import test from 'node:test'
import assert from 'node:assert/strict'
import { createUserAssetSnapshot, PLATFORM_ASSET_COINS } from '../src/admin/mock/userAssetSnapshot.js'
import { createEarnAdminState } from '../src/admin/domain/earn.js'

const now = Date.UTC(2026, 11, 1)
const earnState = createEarnAdminState(now)
const user = { id: 'user_1001', username: 'agent_wang', balance: 500000, frozenBalance: 0 }

test('real asset snapshot uses the user\'s Earn mock holdings and lists every platform coin', () => {
  const snapshot = createUserAssetSnapshot({ user, mode: 'real', earnState, now })
  assert.deepEqual(snapshot.platform.rows.map(row => row.coin), PLATFORM_ASSET_COINS)
  const own = earnState.holdings.filter(row => row.userId === user.id && row.status !== 'redeemed')
  assert.equal(snapshot.earn.activeCount, own.length)
  assert.ok(snapshot.earn.positions.every(row => own.some(holding => holding.id === row.id)))
  assert.equal(snapshot.contract.positionCount, snapshot.contract.positions.length)
  assert.equal(snapshot.contract.marginUsdt, Math.round(snapshot.contract.positions.reduce((sum, row) => sum + row.margin, 0) * 100) / 100)
})

test('simulated snapshot is separate from real data and deterministic per user', () => {
  const real = createUserAssetSnapshot({ user, mode: 'real', earnState, now })
  const demo = createUserAssetSnapshot({ user, mode: 'demo', earnState, now })
  assert.notDeepEqual(demo.platform.rows, real.platform.rows)
  assert.ok(demo.earn.positions.every(row => row.id.startsWith('demo-earn-')))
  assert.deepEqual(createUserAssetSnapshot({ user, mode: 'demo', earnState, now }), demo)
  const empty = createUserAssetSnapshot({ user: { id: 'user_x', balance: 0, frozenBalance: 0 }, mode: 'real', earnState, now })
  assert.equal(empty.platform.totalUsdt, 0)
  assert.equal(empty.contract.positionCount, 0)
  assert.throws(() => createUserAssetSnapshot({ user, mode: 'other', earnState, now }), /未知资产类型/)
})

test('二元期权 wallet sums in-progress stakes and has its own account balances', () => {
  const snapshot = createUserAssetSnapshot({ user, mode: 'real', earnState, now })
  assert.equal(snapshot.options.openCount, snapshot.options.orders.length)
  assert.equal(snapshot.options.openAmountUsdt, Math.round(snapshot.options.orders.reduce((sum, row) => sum + row.amount, 0) * 100) / 100)
  assert.ok(snapshot.options.orders.every(row => row.amount >= 100))
  assert.deepEqual(snapshot.options.account.map(row => row.coin), ['USDT'])
  const empty = createUserAssetSnapshot({ user: { id: 'user_x', balance: 0, frozenBalance: 0 }, mode: 'real', earnState, now })
  assert.equal(empty.options.openCount, 0)
  assert.equal(empty.options.openAmountUsdt, 0)
})
