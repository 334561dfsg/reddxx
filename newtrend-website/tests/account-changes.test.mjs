import 'vue'
import {createServer as createHttpServer} from 'node:http'
import test, {before, after} from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {filterAccountChanges, changeSymbols, CHANGE_TYPES} from '../src/utils/accountChangeTypes.js'

// The account change ledger (資金記錄) reads accountValue, which needs Vite's SSR loader (see account-value.test.mjs).
let server, changesFor, trackChanges, ACCOUNT_KEYS, accountHoldings, balancesOf, credit, debit
before(async () => {
  globalThis.location = {pathname: '/NewQuantCapital/'}
  const saved = new Map()
  globalThis.localStorage = {getItem: k => saved.get(k) || null, setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k)}
  globalThis.document = {documentElement: {lang: ''}}
  server = await createServer({root: fileURLToPath(new URL('..', import.meta.url)), server: {middlewareMode: true, hmr: {server: createHttpServer()}}, appType: 'custom'})
  const load = path => server.ssrLoadModule(path)
  ;({changesFor, trackChanges} = await load('/src/server/accountChanges.js'))
  ;({ACCOUNT_KEYS, accountHoldings} = await load('/src/server/accountValue.js'))
  ;({balancesOf, credit, debit} = await load('/src/mock/ledger.js'))
})
after(async () => { await server?.close() })

const [FUNDING, , EARN] = ['assets.tabs.funding', 'assets.tabs.trading', 'assets.distribution.earnAccount']
const current = mode => Object.fromEntries(ACCOUNT_KEYS.map(key => [key, key === FUNDING
  ? {...balancesOf(mode)} : Object.fromEntries(accountHoldings(mode, key).map(row => [row.symbol, row.amount]))]))

test('seeded history ends at every current balance and never goes negative', () => {
  for (const mode of ['real', 'demo']) {
    const entries = changesFor(mode), last = {}
    assert.ok(entries.length >= 20, `${mode} has a page-worth of history`)
    for (const e of [...entries].reverse()) last[e.account + '|' + e.symbol] = e.balance
    for (const [account, coins] of Object.entries(current(mode))) {
      for (const [symbol, amount] of Object.entries(coins)) assert.ok(Math.abs((last[account + '|' + symbol] || 0) - amount) < 1e-6, `${mode} ${account} ${symbol}`)
    }
    assert.ok(entries.every(e => e.balance >= -1e-9 && e.change !== 0 && CHANGE_TYPES.includes(e.type)))
    assert.ok(entries.every((e, i) => i === 0 || entries[i - 1].createdAt >= e.createdAt), 'newest first')
  }
})

test('a tracked command records one signed entry per account and coin with the balance after it', () => {
  const before = changesFor('demo').length, usdt = balancesOf('demo').USDT
  trackChanges('demo', 'flashExchange', () => { assert.ok(debit('demo', 'USDT', 100)); credit('demo', 'BTC', 0.001) })
  const [top, next] = changesFor('demo')
  assert.equal(changesFor('demo').length, before + 2)
  assert.deepEqual([top.symbol, top.change, top.type], ['BTC', 0.001, 'flashExchange'])
  assert.deepEqual([next.symbol, next.change, next.balance, next.account], ['USDT', -100, usdt - 100, FUNDING])
  // A command that throws before moving money records nothing.
  assert.throws(() => trackChanges('demo', 'withdraw', () => { throw new Error('rejected') }), /rejected/)
  assert.equal(changesFor('demo').length, before + 2)
})

test('filters match type, account and coin; coin options come from the entries', () => {
  const entries = [
    {type: 'deposit', account: FUNDING, symbol: 'USDT'},
    {type: 'earnPurchase', account: EARN, symbol: 'BTC'},
    {type: 'earnPurchase', account: FUNDING, symbol: 'BTC'},
  ]
  assert.equal(filterAccountChanges(entries).length, 3)
  assert.equal(filterAccountChanges(entries, {type: 'earnPurchase', account: FUNDING}).length, 1)
  assert.equal(filterAccountChanges(entries, {symbol: 'USDT', type: 'all'}).length, 1)
  assert.deepEqual(changeSymbols(entries), ['BTC', 'USDT'])
})
