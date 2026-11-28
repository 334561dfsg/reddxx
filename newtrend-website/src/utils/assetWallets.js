// The asset centre's four wallets (user decision 2026-11-29): the overview lists them, each opens
// /assets/wallet/:wallet with its coin list. Names stay the existing account keys; `parts` are the breakdown columns
// (server/accountValue.js ACCOUNT_PARTS) and `links` the wallet's own shortcuts (route paths, without the site prefix).
export const WALLETS = [
  {id: 'funding', key: 'assets.tabs.funding', parts: ['available', 'frozen']},
  {id: 'trading', key: 'assets.tabs.trading', parts: ['margin', 'orderLocked'], links: [{to: '/trade/futures', label: 'assets.wallets.actions.trade'}]},
  {id: 'earn', key: 'assets.distribution.earnAccount', parts: ['holding', 'pendingReview'], links: [{to: '/earn/my-earnings', label: 'assets.wallets.actions.myEarn'}]},
  {id: 'quant-fund', key: 'assets.distribution.quantFundAccount', parts: ['holding', 'pendingReview', 'redeeming']},
]
export const WALLET_IDS = WALLETS.map(wallet => wallet.id)
export const walletById = id => WALLETS.find(wallet => wallet.id === id) || null

/** Share of the total in percent (0 when the total is 0), one decimal. */
export const walletShare = (value, total) => total > 0 ? Math.round(value / total * 1000) / 10 : 0

/** Rows for the coin list: search by symbol (case-insensitive) and optionally hide zero amounts. */
export function filterWalletRows(rows, {query = '', hideZero = false} = {}) {
  const text = query.trim().toUpperCase()
  return rows.filter(row => (!text || row.symbol.toUpperCase().includes(text)) && (!hideZero || row.amount > 0))
}
