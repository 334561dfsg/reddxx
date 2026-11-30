// Delivery (二元期權) periods: [seconds, payout %, minimum stake USDT] (user reference, 2026-11-30).
export const deliveryPeriods=[[30,15,100],[60,20,10000],[90,25,50000],[120,30,100000],[180,50,500000],[300,70,1000000],[86400,100,1000000]]
export const deliveryMinimum=duration=>deliveryPeriods.find(([seconds])=>seconds===Number(duration))?.[2]
export const leverageOptions=[1,25,50,75,100,125,150,175,200]
export const tradeFeeRate=.0005
export function orderEstimate({kind,side='buy',amount,price,leverage=1,rate=0}){
 const value=Math.max(0,Number(amount)||0),p=Number(price),valid=Number.isFinite(p)&&p>0
 const notional=kind==='spot'&&side==='sell'?(valid?value*p:0):value
 return {quantity:kind==='options'?value:valid?(kind==='spot'&&side==='sell'?value:value/p):0,
  notional,margin:kind==='futures'?notional/Number(leverage):0,
  fee:kind==='options'?0:notional*tradeFeeRate,expected:kind==='options'?value*rate/100:0}
}
export function validStops(side,price,tp,sl){
 if(tp!==''&&(!Number.isFinite(Number(tp))||Number(tp)<=0||(side==='buy'?Number(tp)<=price:Number(tp)>=price)))return false
 if(sl!==''&&(!Number.isFinite(Number(sl))||Number(sl)<=0||(side==='buy'?Number(sl)>=price:Number(sl)<=price)))return false
 return tp!==''||sl!==''
}
