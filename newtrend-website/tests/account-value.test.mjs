import 'vue'
import {createServer as createHttpServer} from 'node:http'
import test, {before, after} from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'

// accountValue reads the price snapshot through data.js (Vite-only imports), so the modules load through Vite's SSR
// loader; every store is taken from the same module graph.
let server, accountValues, accountHoldings, ACCOUNT_PARTS, totalValue, balanceOf, debit, c2cStateFor, quantFundAccount, walletRecords, earnPortfolioFor, tradeOrdersFor
before(async () => {
  globalThis.location = {pathname: '/NewQuantCapital/'}
  const saved = new Map()
  globalThis.localStorage = {getItem: k => saved.get(k) || null, setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k)}
  globalThis.document = {documentElement: {lang: ''}}
  server = await createServer({root: fileURLToPath(new URL('..', import.meta.url)), server: {middlewareMode: true, hmr: {server: createHttpServer()}}, appType: 'custom'})
  const load = path => server.ssrLoadModule(path)
  ;({accountValues, accountHoldings, ACCOUNT_PARTS, totalValue} = await load('/src/server/accountValue.js'))
  ;({balanceOf, debit} = await load('/src/mock/ledger.js'))
  ;({c2cStateFor} = await load('/src/server/c2cStore.js'))
  ;({quantFundAccount} = await load('/src/server/quantFundPortfolio.js'))
  ;({walletRecords} = await load('/src/server/walletRecords.js'))
  ;({earnPortfolioFor} = await load('/src/server/earnPortfolio.js'))
  ;({tradeOrdersFor} = await load('/src/server/tradingFunds.js'))
})
after(async () => { await server?.close() })

const DEMO = 'common.demo.demo'
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≈ ${b}`)

test('money that left the available balance but is still the user\'s keeps counting toward the total', () => {
  const before = totalValue(DEMO)
  // A pending withdrawal: debited and recorded as pending.
  assert.ok(debit(DEMO, 'USDT', 100))
  walletRecords.demo.unshift({id: 'w-test', kind: 'withdraw', amount: 100, symbol: 'USDT', status: 'pending', createdAt: Date.now()})
  near(totalValue(DEMO), before)
  // A C2C sell waiting for review: the coin is locked.
  assert.ok(debit(DEMO, 'USDT', 200))
  c2cStateFor(DEMO).orders.unshift({id: 'c-test', side: 'sell', symbol: 'USDT', status: 'pending_review', locked: 200})
  near(totalValue(DEMO), before)
  // An Earn subscription waiting for review: the amount is debited.
  assert.ok(debit(DEMO, 'USDT', 300))
  earnPortfolioFor(DEMO).orders.unshift({id: 'e-test', symbol: 'USDT', amount: 300, status: 'pending_review'})
  near(totalValue(DEMO), before)
  // A Quant Fund order under redemption review still holds its principal.
  const order = quantFundAccount.orders.find(o => o.mode === 'demo' && o.status === 'active')
  if (order) {
    const fund = accountValues(DEMO)['assets.distribution.quantFundAccount']
    order.status = 'redeem_pending_review'
    near(accountValues(DEMO)['assets.distribution.quantFundAccount'], fund)
    order.status = 'active'
  }
  // An open limit order locks its unfilled share only.
  assert.ok(debit(DEMO, 'USDT', 50))
  tradeOrdersFor(DEMO).unshift({id: 't-test', bucket: 'openOrders', quantity: 2, filledQuantity: 0, reserved: {asset: 'USDT', amount: 50}})
  near(totalValue(DEMO), before)
  assert.ok(balanceOf(DEMO, 'USDT') >= 0)
})

test('each account value is the USDT sum of its per-coin rows, and every row carries the account\'s parts', async () => {
  const {WALLETS} = await server.ssrLoadModule('/src/utils/assetWallets.js')
  for (const wallet of WALLETS) assert.deepEqual(wallet.parts, ACCOUNT_PARTS[wallet.key], `${wallet.id} columns match the server`)
  const values = accountValues(DEMO)
  for (const [account, value] of Object.entries(values)) {
    const rows = accountHoldings(DEMO, account)
    near(rows.reduce((s, row) => s + row.value, 0), value)
    for (const row of rows) {
      assert.deepEqual(Object.keys(row.parts), ACCOUNT_PARTS[account])
      near(Object.values(row.parts).reduce((s, v) => s + v, 0), row.amount)
    }
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].value >= rows[i].value, 'largest value first')
  }
  assert.deepEqual(accountHoldings(DEMO, 'nope'), [])
})

test('funding lists every depositable coin and splits available from frozen', () => {
  const symbols = accountHoldings('common.demo.real', 'assets.tabs.funding').map(row => row.symbol)
  for (const symbol of ['USDT', 'USDC', 'BTC', 'ETH', 'SOL', 'DAI']) assert.ok(symbols.includes(symbol), symbol)
  const usdt = () => accountHoldings(DEMO, 'assets.tabs.funding').find(row => row.symbol === 'USDT')
  const before = usdt()
  assert.ok(debit(DEMO, 'USDT', 40))
  c2cStateFor(DEMO).orders.unshift({id: 'c-split', side: 'sell', symbol: 'USDT', status: 'pending_review', locked: 40})
  near(usdt().parts.available, before.parts.available - 40)
  near(usdt().parts.frozen, before.parts.frozen + 40)
  near(usdt().amount, before.amount)
})

test('earn rows group by coin; quant fund rows are USDT by order status', () => {
  earnPortfolioFor(DEMO).holdings.unshift({id: 'h-eth', symbol: 'ETH', principal: 2, status: 'active'})
  const eth = accountHoldings(DEMO, 'assets.distribution.earnAccount').find(row => row.symbol === 'ETH')
  assert.ok(eth && eth.parts.holding >= 2)
  for (const row of accountHoldings(DEMO, 'assets.distribution.quantFundAccount')) assert.equal(row.symbol, 'USDT')
})
