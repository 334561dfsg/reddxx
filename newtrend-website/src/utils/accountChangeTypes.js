// Account change ledger types (資金記錄, server/accountChanges.js) in filter order; labels under assets.changes.types.
export const CHANGE_TYPES=['deposit','withdraw','flashExchange','demoClaim','donation','c2cSellFreeze','c2cSellUnfreeze',
 'futuresOpen','futuresClose','cancelRefund','spotBuy','spotSell','optionsOrder','optionsSettle',
 'earnPurchase','earnRedeem','quantFundPurchase','quantFundRedeem','quantFundRefund','aiQuantPurchase','aiQuantRedeem']

/** Entries matching the 資金記錄 filters ('all' or '' matches everything). */
export function filterAccountChanges(entries,{type='all',account='all',symbol='all'}={}){
 const any=value=>!value||value==='all'
 return entries.filter(e=>(any(type)||e.type===type)&&(any(account)||e.account===account)&&(any(symbol)||e.symbol===symbol))
}
/** Coins present in the entries, alphabetical. */
export const changeSymbols=entries=>[...new Set(entries.map(e=>e.symbol))].sort()
