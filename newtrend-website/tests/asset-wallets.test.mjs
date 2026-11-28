import test from 'node:test'
import assert from 'node:assert/strict'
import {WALLETS, WALLET_IDS, walletById, walletShare, filterWalletRows} from '../src/utils/assetWallets.js'

test('four wallets with the existing account keys, in the overview order', () => {
  assert.deepEqual(WALLETS.map(w => w.key), ['assets.tabs.funding', 'assets.tabs.trading', 'assets.distribution.earnAccount', 'assets.distribution.quantFundAccount'])
  assert.deepEqual(WALLET_IDS, ['funding', 'trading', 'earn', 'quant-fund'])
  assert.equal(walletById('earn').key, 'assets.distribution.earnAccount')
  assert.equal(walletById('x'), null)
})

test('share is a one-decimal percentage and 0 without a total', () => {
  assert.equal(walletShare(1, 3), 33.3)
  assert.equal(walletShare(5, 0), 0)
})

test('coin rows filter by symbol and optionally hide zero amounts', () => {
  const rows = [{symbol: 'USDT', amount: 5}, {symbol: 'USDC', amount: 0}, {symbol: 'BTC', amount: 1}]
  assert.deepEqual(filterWalletRows(rows, {query: ' us '}).map(r => r.symbol), ['USDT', 'USDC'])
  assert.deepEqual(filterWalletRows(rows, {hideZero: true}).map(r => r.symbol), ['USDT', 'BTC'])
  assert.equal(filterWalletRows(rows).length, 3)
})
