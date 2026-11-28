import {balancesOf} from '../mock/ledger.js'
import {priceOf} from '../mock/prices.js'
import {tradeOrdersFor} from './tradingFunds.js'
import {earnPortfolioFor} from './earnPortfolio.js'
import {quantFundAccount,fundMode} from './quantFundPortfolio.js'
import {c2cStateFor} from './c2cStore.js'
import {walletRecords,walletMode} from './walletRecords.js'
import {CHAIN_COINS} from '../mock/chains.js'

// Per-account, per-coin holdings for a mode, from the mock stores: one source for the Assets overview, the wallet
// detail pages and the header menu (account values are the USDT sum of these rows). Money that has left the available
// balance but still belongs to the user counts toward its account (review 2026-11-27): funds waiting for review or
// redemption, margin and order locks, C2C sell locks and pending withdrawals.
export const ACCOUNT_KEYS=['assets.tabs.funding','assets.tabs.trading','assets.distribution.earnAccount','assets.distribution.quantFundAccount']
/** Breakdown columns per account (locale keys under assets.wallets.parts); every row carries each of them. */
export const ACCOUNT_PARTS={
 'assets.tabs.funding':['available','frozen'],
 'assets.tabs.trading':['margin','orderLocked'],
 'assets.distribution.earnAccount':['holding','pendingReview'],
 'assets.distribution.quantFundAccount':['holding','pendingReview','redeeming'],
}
const EARN_HELD=['active','redeeming','matured']

// Adds amount to the symbol's part, creating the row with every part at 0.
function collector(account){
 const rows=new Map()
 const add=(symbol,part,amount)=>{
  const value=Number(amount)||0
  if(!symbol||!value)return
  ensure(symbol)
  rows.get(symbol).parts[part]+=value
 }
 const ensure=symbol=>{if(!rows.has(symbol))rows.set(symbol,{symbol,parts:Object.fromEntries(ACCOUNT_PARTS[account].map(p=>[p,0]))})}
 return {add,ensure,rows}
}

/**
 * Funding: available balances; frozen = coins locked by pending C2C sells and pending withdrawals. Every depositable
 * coin is listed, at 0 when not held, so the wallet always shows where to deposit.
 */
function fundingRows(mode){
 const {add,ensure,rows}=collector('assets.tabs.funding')
 for(const {symbol} of CHAIN_COINS)ensure(symbol)
 for(const [symbol,amount] of Object.entries(balancesOf(mode)))add(symbol,'available',amount)
 for(const o of c2cStateFor(mode).orders)if(o.side==='sell'&&o.status==='pending_review')add(o.symbol,'frozen',o.locked)
 for(const r of walletRecords[walletMode(mode)])if(r.kind==='withdraw'&&r.status==='pending')add(r.symbol,'frozen',Math.abs(r.amount))
 return rows
}
/** Trading: open-position margin (USDT) plus the funds still locked by open orders and running delivery orders. */
function tradingRows(mode){
 const {add,rows}=collector('assets.tabs.trading')
 for(const o of tradeOrdersFor(mode)){
  if(o.bucket==='positions'){add('USDT','margin',o.margin);continue}
  const open=['openOrders','spotOpenOrders'].includes(o.bucket)||(o.bucket==='optionsOrders'&&!o.settled)
  if(!open||!o.reserved)continue
  // A partly filled order still locks only its unfilled share (same rule as releaseTradeFunds).
  const unfilled=o.quantity?1-Math.min(1,(o.filledQuantity||0)/o.quantity):1
  add(o.reserved.asset,'orderLocked',o.reserved.amount*(o.bucket==='optionsOrders'?1:unfilled))
 }
 return rows
}
/** Earn: holdings' principal plus subscriptions waiting for review (their amount is already debited). */
function earnRows(mode){
 const {add,rows}=collector('assets.distribution.earnAccount'),portfolio=earnPortfolioFor(mode)
 for(const h of portfolio.holdings)if(EARN_HELD.includes(h.status))add(h.symbol,'holding',h.principal)
 for(const o of portfolio.orders)if(o.status==='pending_review')add(o.symbol,'pendingReview',o.amount)
 return rows
}
/** Quant Fund: principal of orders in review, active, or under redemption review (always USDT). */
function quantFundRows(mode){
 const {add,rows}=collector('assets.distribution.quantFundAccount'),part={pending_review:'pendingReview',active:'holding',redeem_pending_review:'redeeming'}
 for(const o of quantFundAccount.orders)if(o.mode===fundMode(mode)&&part[o.status])add('USDT',part[o.status],o.principal)
 return rows
}
const BUILDERS={'assets.tabs.funding':fundingRows,'assets.tabs.trading':tradingRows,'assets.distribution.earnAccount':earnRows,'assets.distribution.quantFundAccount':quantFundRows}

/**
 * One account's coins: [{symbol, parts: {part: amount}, amount, price, value}], largest USDT value first, then by
 * symbol. Other accounts list only the coins they hold.
 */
export function accountHoldings(mode,account){
 const build=BUILDERS[account]
 if(!build)return []
 return [...build(mode).values()].map(row=>{
  const amount=Object.values(row.parts).reduce((s,v)=>s+v,0),price=priceOf(row.symbol)
  return {...row,amount,price,value:amount*price}
 }).sort((a,b)=>b.value-a.value||a.symbol.localeCompare(b.symbol))
}
export function accountValues(mode){
 return Object.fromEntries(ACCOUNT_KEYS.map(key=>[key,accountHoldings(mode,key).reduce((s,row)=>s+row.value,0)]))
}
export const totalValue=mode=>Object.values(accountValues(mode)).reduce((s,v)=>s+v,0)
