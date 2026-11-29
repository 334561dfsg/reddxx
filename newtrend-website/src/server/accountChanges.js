import {reactive} from 'vue'
import {balancesOf} from '../mock/ledger.js'
import {modeKey} from '../utils/accountMode.js'
import {bootAt,clock,DAY,HOUR} from '../mock/clock.js'
import {ACCOUNT_KEYS,accountHoldings} from './accountValue.js'
import {quantFundAccount} from './quantFundPortfolio.js'
export {CHANGE_TYPES} from '../utils/accountChangeTypes.js'

// 資金記錄 as an account change ledger (user decision 2026-11-29, following the reference Account Change Records):
// one entry per account and coin whose balance moved, with the signed change and the balance after it. Domain
// commands run inside trackChanges(mode, type, fn), which compares every account's balances before and after, so a
// flash exchange gives two funding entries and an Earn subscription a funding debit plus an Earn credit. Balances:
// funding = available ledger balance (frozen funds have left it); the other accounts = their accountHoldings rows.
// History is seeded lazily from the boot state so the running balances end at the current ones. In memory only.
export const FUNDING=ACCOUNT_KEYS[0]
const [,TRADING,EARN,QUANT_FUND]=ACCOUNT_KEYS
const round=value=>Math.round(value*1e8)/1e8
const changes=reactive({real:null,demo:null})
let sequence=0

/** {account: {symbol: amount}} for every account of a mode. */
function balances(mode){
 const out={[FUNDING]:{...balancesOf(mode)}}
 for(const key of ACCOUNT_KEYS.slice(1))out[key]=Object.fromEntries(accountHoldings(mode,key).map(row=>[row.symbol,row.amount]))
 return out
}
/** Entries for every account/coin whose balance differs; debits first so a newest-first list shows the credit on top. */
function diff(before,after,type,createdAt){
 const rows=[]
 for(const account of ACCOUNT_KEYS)for(const symbol of new Set([...Object.keys(before[account]||{}),...Object.keys(after[account]||{})])){
  const from=before[account]?.[symbol]||0,to=after[account]?.[symbol]||0,change=round(to-from)
  if(Math.abs(change)>1e-9)rows.push({id:`AC-${createdAt}-${++sequence}`,account,type,symbol,change,balance:round(to),createdAt})
 }
 return rows.sort((a,b)=>(a.account===FUNDING?0:1)-(b.account===FUNDING?0:1)||a.change-b.change)
}

/**
 * Seed history for a mode: Quant Fund orders with their subscription, refund and redemption events, a deposit (real)
 * or simulated-funds claim (demo) before each purchase, and one subscription per coin for the Earn holdings and
 * trading margin. The funding difference left at the end is an opening deposit/claim, so every balance ends exactly
 * at its boot value.
 */
function seed(mode){
 const key=modeKey(mode),real=key==='real',fundIn=real?'deposit':'demoClaim',events=[]
 const event=(at,type,rows)=>events.push({at,type,rows})
 const purchase=(at,type,account,symbol,amount)=>{
  event(at-2*HOUR,fundIn,[[FUNDING,symbol,amount]])
  event(at,type,[[FUNDING,symbol,-amount],[account,symbol,amount]])
 }
 for(const o of quantFundAccount.orders){
  if(o.mode!==key||!o.subscribedAt||o.subscribedAt>=bootAt)continue
  if(real)purchase(o.subscribedAt,'quantFundPurchase',QUANT_FUND,'USDT',o.principal)
  else event(o.subscribedAt,'quantFundPurchase',[[FUNDING,'USDT',-o.principal],[QUANT_FUND,'USDT',o.principal]])
  const back=o.status==='rejected'?{at:o.subscribedAt+DAY,type:'quantFundRefund',amount:o.principal}:o.settledAt?{at:o.settledAt,type:'quantFundRedeem',amount:o.returned??o.principal}:null
  if(!back)continue
  event(back.at,back.type,[[QUANT_FUND,'USDT',-o.principal],[FUNDING,'USDT',back.amount]])
  // Seeded real funds leave again, so the real funding balance stays at its boot value.
  if(real&&back.at<bootAt-HOUR)event(back.at+3*HOUR,'withdraw',[[FUNDING,'USDT',-back.amount]])
 }
 const final=(account,symbol)=>events.reduce((sum,e)=>sum+e.rows.filter(([a,s])=>a===account&&s===symbol).reduce((s,[, ,v])=>s+v,0),0)
 const now=balances(mode)
 ;[[EARN,'earnPurchase',3],[TRADING,'futuresOpen',2]].forEach(([account,type,offset])=>{
  Object.entries(now[account]).forEach(([symbol,amount],i)=>{
   const missing=round(amount-final(account,symbol))
   if(missing>0)purchase(bootAt-(offset+i*4)*DAY-5*HOUR,type,account,symbol,missing)
  })
 })
 const opening=Math.min(bootAt-30*DAY,...events.map(e=>e.at))-DAY
 for(const [symbol,amount] of Object.entries(now[FUNDING])){
  const missing=round(amount-final(FUNDING,symbol))
  if(missing>0)event(opening,fundIn,[[FUNDING,symbol,missing]])
 }
 events.sort((a,b)=>a.at-b.at)
 const running={},entries=[]
 for(const e of events){
  const before={},after={}
  for(const [account,symbol,change] of e.rows){
   const id=account+'|'+symbol,from=running[id]||0
   running[id]=round(from+change)
   ;(before[account]??={})[symbol]=from;(after[account]??={})[symbol]=running[id]
  }
  entries.push(...diff(before,after,e.type,e.at))
 }
 return entries.reverse()
}

/** A mode's entries, newest first (seeded on first use). */
export function changesFor(mode){
 const key=modeKey(mode)
 if(!changes[key])changes[key]=seed(mode)
 return changes[key]
}

/**
 * Runs a money-moving command and records every balance it changed as `type` (one of CHANGE_TYPES). Works for
 * commands that throw (nothing changed, nothing recorded) and returns the command's result.
 */
export function trackChanges(mode,type,fn){
 const list=changesFor(mode),before=balances(mode)
 try{return fn()}
 finally{list.unshift(...diff(before,balances(mode),type,clock.now()).reverse())}
}

/** Test hook. */
export function resetAccountChanges(){changes.real=null;changes.demo=null}
