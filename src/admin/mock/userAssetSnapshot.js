import { frontAssetHoldingCoinMarket } from '../../constants/frontAssetCenterDemo.js'

// Per-user asset snapshot for the admin user list (真实资产 / 模拟资产).
// Prototype only: everything is derived in page memory. Real-mode Earn
// positions come from the admin Earn mock (`earnAdmin.holdings`); platform
// wallets, account balances, contract positions and 二元期权 orders have no per-user mock
// source yet, so they are derived deterministically from the user's mock
// balance. Simulated mode uses a separate demo bankroll and seed so the two
// accounts never share numbers. Values are USDT estimates at mock prices.

export const USER_ASSET_MODES = Object.freeze({
  real: { key: 'real', label: '真实资产', title: '真实资产明细', accountLabel: '真实账户' },
  demo: { key: 'demo', label: '模拟资产', title: '模拟资产明细', accountLabel: '模拟账户' }
})

export const PLATFORM_ASSET_COINS = Object.freeze(['BTC', 'ETH', 'USDC', 'USDT', 'USD', 'EUR', 'GBP', 'SOL'])
const FIAT = { USD: { price: 1, precision: 2 }, EUR: { price: 1.08, precision: 2 }, GBP: { price: 1.27, precision: 2 } }
const CONTRACT_SYMBOLS = ['BTC', 'ETH', 'SOL']
const LEVERAGES = [5, 10, 20, 25, 50]
const LIVE_EARN_STATUSES = new Set(['active', 'matured', 'redeeming'])
const DEMO_BANKROLL = 100000
const DAY = 86400000

const hashToSeed = (input) => {
  let h = 2166136261
  for (const char of String(input ?? '')) h = Math.imul(h ^ char.charCodeAt(0), 16777619)
  return h >>> 0
}
const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const round = (value, precision = 8) => Math.round((Number(value) + Number.EPSILON) * 10 ** precision) / 10 ** precision

export function assetCoinMeta(coin) {
  if (FIAT[coin]) return FIAT[coin]
  const market = frontAssetHoldingCoinMarket(coin) || {}
  return { price: Number(market.usdPrice) || (coin === 'USDT' || coin === 'USDC' ? 1 : 0), precision: market.precision ?? 8 }
}

// Mock quote wobble on refresh; stablecoins and fiat stay fixed.
const priceAt = (coin, tick) => {
  const { price } = assetCoinMeta(coin)
  if (!tick || FIAT[coin] || coin === 'USDT' || coin === 'USDC') return price
  return price * (1 + Math.sin(tick * 0.9 + coin.length) * 0.004)
}

// Split a USDT value across coins with seeded weights; some coins stay zero.
function splitBalances(coins, totalUsdt, rand, tick) {
  const weights = coins.map(() => (rand() < 0.35 ? 0 : 0.2 + rand()))
  if (totalUsdt > 0 && weights.every(weight => weight === 0)) weights[coins.indexOf('USDT')] = 1
  const sum = weights.reduce((total, weight) => total + weight, 0) || 1
  return coins.map((coin, index) => {
    // Holdings are fixed by the seed; only their mock valuation moves with the quote tick.
    const { precision, price: basePrice } = assetCoinMeta(coin)
    const price = priceAt(coin, tick)
    const amount = basePrice ? round(totalUsdt * weights[index] / sum / basePrice, precision) : 0
    return { coin, amount, precision, price, valueUsdt: round(amount * price, 2) }
  })
}

const sumValue = (rows, key = 'valueUsdt') => round(rows.reduce((total, row) => total + Number(row[key] || 0), 0), 2)

function realEarnPositions(user, earnState, tick) {
  return (earnState?.holdings ?? [])
    .filter(holding => holding.userId === user.id && LIVE_EARN_STATUSES.has(holding.status))
    .map(holding => {
      const price = priceAt(holding.symbol, tick)
      return {
        id: holding.id, productName: holding.productName, symbol: holding.symbol, status: holding.status,
        principal: holding.principal, accrued: holding.accrued,
        principalUsdt: round(holding.principal * price, 2), accruedUsdt: round(holding.accrued * price, 2)
      }
    })
}

function demoEarnPositions(user, earnState, rand, now, tick) {
  const products = (earnState?.products ?? []).filter(product => product.status === 'enabled')
  const count = products.length ? Math.floor(rand() * 4) : 0
  return Array.from({ length: count }, (_, index) => {
    const product = products[Math.floor(rand() * products.length)]
    const price = priceAt(product.symbol, tick)
    const unitPrice = assetCoinMeta(product.symbol).price || 1
    const principal = round((500 + rand() * 9500) / unitPrice, unitPrice > 100 ? 4 : 0)
    const startedAt = now - Math.floor(1 + rand() * 60) * DAY - Math.floor(rand() * DAY)
    const days = Math.floor((now - startedAt) / DAY)
    const accrued = round(principal * Number(product.rate || 0) / 100 * days, 8)
    return {
      id: `demo-earn-${user.id}-${index}`, productName: product.name, symbol: product.symbol, status: 'active',
      principal, accrued, principalUsdt: round(principal * price, 2), accruedUsdt: round(accrued * price, 2)
    }
  })
}

function contractPositions(user, rand, budgetUsdt, tick, mode) {
  const count = budgetUsdt > 0 ? Math.floor(rand() * 4) : 0
  return Array.from({ length: count }, (_, index) => {
    const symbol = CONTRACT_SYMBOLS[Math.floor(rand() * CONTRACT_SYMBOLS.length)]
    const leverage = LEVERAGES[Math.floor(rand() * LEVERAGES.length)]
    const margin = round(Math.max(50, budgetUsdt * (0.04 + rand() * 0.12)), 2)
    const entryPrice = assetCoinMeta(symbol).price * (0.97 + rand() * 0.06)
    const side = rand() < 0.5 ? 'long' : 'short'
    const markPrice = priceAt(symbol, tick)
    const size = margin * leverage / entryPrice
    const pnl = round((markPrice - entryPrice) * size * (side === 'long' ? 1 : -1), 2)
    return {
      id: `${mode}-perp-${user.id}-${index}`, symbol: `${symbol}USDT`, side, leverage, margin,
      positionValue: round(size * markPrice, 2), unrealizedPnl: pnl
    }
  })
}

// 二元期权: in-progress orders lock their stake until the period settles (period seconds as on the public site).
const OPTION_PERIODS = [30, 60, 90, 120, 180, 300]
function optionOrders(user, rand, budgetUsdt, mode) {
  const count = budgetUsdt > 0 ? Math.floor(rand() * 4) : 0
  return Array.from({ length: count }, (_, index) => ({
    id: `${mode}-option-${user.id}-${index}`,
    period: OPTION_PERIODS[Math.floor(rand() * OPTION_PERIODS.length)],
    amount: round(Math.max(100, budgetUsdt * (0.05 + rand() * 0.2)), 2)
  }))
}

function accountBalances(coins, rand, totalUsdt, tick) {
  return splitBalances(coins, totalUsdt, rand, tick)
}

/**
 * @param {{ user: object, mode: 'real'|'demo', earnState?: object, now?: number, tick?: number }} input
 */
export function createUserAssetSnapshot({ user, mode, earnState, now = Date.now(), tick = 0 }) {
  if (!user) throw new Error('缺少用户')
  if (!USER_ASSET_MODES[mode]) throw new Error('未知资产类型')
  const demo = mode === 'demo'
  const rand = mulberry32(hashToSeed(`${user.id}:${mode}`))
  const base = demo ? DEMO_BANKROLL : Math.max(0, Number(user.balance) || 0)
  const frozen = demo ? DEMO_BANKROLL * 0.2 : Math.max(0, Number(user.frozenBalance) || 0)

  const platform = splitBalances(PLATFORM_ASSET_COINS, base * 0.6, rand, tick)
  const earnPositions = demo ? demoEarnPositions(user, earnState, rand, now, tick) : realEarnPositions(user, earnState, tick)
  const earnAccount = accountBalances(['USDT'], rand, frozen * 0.5, tick)
  const contracts = contractPositions(user, rand, base * 0.3, tick, mode)
  const contractAccount = accountBalances(['USDT'], rand, base * 0.1, tick)
  // Drawn last so adding this wallet leaves the earlier sections' seeded numbers unchanged.
  const options = optionOrders(user, rand, base * 0.05, mode)
  const optionAccount = accountBalances(['USDT'], rand, base * 0.05, tick)

  return {
    mode, userId: user.id, username: user.username, refreshedAt: now,
    platform: { rows: platform, totalUsdt: sumValue(platform) },
    earn: {
      positions: earnPositions,
      activeCount: earnPositions.length,
      totalInvestedUsdt: sumValue(earnPositions, 'principalUsdt'),
      totalYieldUsdt: sumValue(earnPositions, 'accruedUsdt'),
      account: earnAccount
    },
    contract: {
      positions: contracts,
      positionCount: contracts.length,
      positionValueUsdt: sumValue(contracts, 'positionValue'),
      marginUsdt: sumValue(contracts, 'margin'),
      unrealizedPnlUsdt: sumValue(contracts, 'unrealizedPnl'),
      account: contractAccount
    },
    options: {
      orders: options,
      openCount: options.length,
      openAmountUsdt: sumValue(options, 'amount'),
      account: optionAccount
    }
  }
}
