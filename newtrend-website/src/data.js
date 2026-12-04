import {locale,t} from './i18n'
import {earnProductFacts} from './mock/catalog.js'
import marketSnapshot from './market-snapshot.json'
import {registerSnapshotPrices} from './mock/prices.js'
export const asset = name => `/NewQuantCapital/assets/${name}`
export const markets = [
 ['BTC','BTC/USD',60742.62,-1.35,1605000000,'b51de01bf12525db.png',"home.products.perpTag1"],['ETH','ETH/USD',1708.29,-1.40,731000000,'7165d5832d0bb5bc.png',"home.products.perpTag1"],['BNB','BNB/USD',555.78,-.9,84241100,'7416562e16eb23d8.png',"home.products.perpTag1"],['SOL','SOL/USD',71.96,.11,281000000,'42fe76cb3bb1504a.png',"home.products.perpTag1"],['USDC','USDC/USD',1.00109,-.02,2118000000,'44a08293319a58ea.svg',"home.products.perpTag1"],['SPCX','SPCX',134.83,2.22,1932000000,'aee701b4fc2167a7.webp',"aiQuant.market.stock"],['XRP','XRP/USD',.9615,2.46,168000000,'e9782e53bbd14c10.png',"home.products.perpTag1"],['ADA','ADA/USD',.1498,2.67,30711400,'9973f875c9ce0692.png',"home.products.perpTag1"],['EUR','EUR/USD',1.09121,.09,546800,null,"aiQuant.market.forex"],['GBP','GBP/USD',1.30462,.11,690500,null,"aiQuant.market.forex"],['USD','USD/JPY',159.191,.12,36189800,null,"aiQuant.market.forex"],['AAPL','AAPL',351.2,.86,121000000,null,"aiQuant.market.stock"],['MSFT','MSFT',496.35,-.45,245000000,null,"aiQuant.market.stock"],['NVIDIA','NVIDIA',164.24,21.56,356000000,null,"aiQuant.market.stock"]
].map(([symbol,name,price,change,volume,image,category])=>({symbol,name,id:name.replace('/',''),price,change,volume,image,category}))
registerSnapshotPrices(markets.map(m=>[m.symbol,m.price]))
const fiat=new Set(['USD','EUR','GBP','JPY','CHF','CAD','AUD','NZD','TWD','THB','KRW','RUB'])
for(const row of marketSnapshot){if(markets.some(m=>m.name===row.name))continue;const symbol=row.name.split('/')[0];markets.push({...row,symbol,id:row.name.replace('/',''),volume:'—',image:null,category:row.name.includes('/')?(fiat.has(symbol)?"aiQuant.market.forex":"home.products.perpTag1"):"aiQuant.market.stock"})}
// Crypto instruments settle in USDT; retain legacy route IDs for existing links.
for(const market of markets){if(market.category==='home.products.perpTag1')market.name=market.name.replace(/\/USD$/, '/USDT')}
// Trading-only synthetic energy quotes; other site market sections keep their own catalog.
export const tradingMarkets = [
 ...markets.filter(m=>m.category!=='aiQuant.market.stock'),
 ...[
  ['WTI',72.48,1.26,186420000],
  ['BRENT',76.32,.84,142560000],
  ['NG',3.245,-1.18,68430000],
 ].map(([symbol,price,change,volume])=>({symbol,name:`${symbol}/USDT`,id:`${symbol}USDT`,price,change,volume,image:null,category:'trade.pages.energy'})),
]
export const hotStocks=[['BABA','84.425','-0.345','-0.80%'],['COIN','107.64','+0.6','+0.53%'],['HYUNDAI','205.895','+21.02','+11.44%'],['MSTR','82.975','-1.12','-1.30%'],['RKLB','49.965','+1.51','+3.13%'],['SKHYNIX','873.105','+66.52','+7.87%'],['SNDK','86.995','+3.15','+3.62%'],['UBER','64.69','-0.07','-0.13%']]
export const features=[["home.whyNvdx.features.multiAsset.title","home.whyNvdx.features.multiAsset.desc",'bbf6320a56018d43.webp','layers','/trade/futures/BTCUSD'],["home.whyNvdx.features.aiAssisted.title","home.whyNvdx.features.aiAssisted.desc",'541c9d203a4d25c5.webp','sparkles','/ai-quant'],["home.whyNvdx.features.web3Custody.title","auth.featureSecurityDesc",'d7f8014d43243489.webp','shield','/profile'],["home.whyNvdx.features.liquidity.title","home.whyNvdx.features.liquidity.desc",'b8253acd0b1b6b5d.webp','zap','/trade/futures/BTCUSD']]
// Reference: https://newtrendcapital.com/en-US/ (public partner links).
export const partners=[
  {
    "name": "Fidelity",
    "logo": "7f5c35ad0f0038a5.png",
    "url": "https://www.fidelity.com/"
  },
  {
    "name": "Union Investment",
    "logo": "88fbedaedabe15c7.png",
    "url": "https://www.union-investment.com/"
  },
  {
    "name": "Binance",
    "logo": "fd26306fe9d2e533.png",
    "url": "https://www.binance.com"
  },
  {
    "name": "Goldman Sachs",
    "logo": "c8cca055873819b3.png",
    "url": "https://www.goldmansachs.com/"
  },
  {
    "name": "Trust Wallet",
    "logo": "f954c7edc3293e10.png",
    "url": "https://trustwallet.com"
  },
  {
    "name": "Strike",
    "logo": "44b3d92cb5e91132.png",
    "url": "https://strike.me/int/en/"
  },
  {
    "name": "KKR",
    "logo": "f240e49d98ecac41.png",
    "url": "https://www.kkr.com/"
  },
  {
    "name": "J.P. Morgan Asset Management",
    "logo": "23faa236e84e0234.png",
    "url": "https://am.jpmorgan.com"
  },
  {
    "name": "Invesco",
    "logo": "830a0a4b9640867e.png",
    "url": "https://www.invesco.com"
  },
  {
    "name": "imToken",
    "logo": "8dfd0b3cdb8c20ac.png",
    "url": "https://token.im/"
  },
  {
    "name": "FOREX.com",
    "logo": "134815be9ba10a2f.png",
    "url": "https://www.forex.com/"
  },
  {
    "name": "Crypto.com",
    "logo": "90a690f81ca1ea6c.png",
    "url": "https://crypto.com"
  },
  {
    "name": "Bank of America",
    "logo": "4ee674b0221b11e5.png",
    "url": "https://www.bankofamerica.com/"
  },
  {
    "name": "Amazon Web Services",
    "logo": "e8ad1a7eca1a5831.png",
    "url": "https://aws.amazon.com"
  }
]
export const members=[["data.ui.markZuckerberg",'bf58070130c79d6d.jpg'],["data.ui.jeremyColler",'271b1d9b358466e8.jpg'],["data.ui.rayDalio",'ae16e66d7bd849f5.webp'],["data.ui.cathieWood",'09519cb75f09b26d.webp']]
// Earn products: catalogue facts from mock/catalog.js plus a locale-aware display name.
export const products=earnProductFacts.map(({baseName:name,...facts})=>({...facts,get name(){if(locale.value==='zh-TW')return `${facts.symbol} ${name}`;return t('earn.productName',{symbol:facts.symbol,term:facts.days?t('earn.fixedTermName',{count:facts.days}):t('aiQuant.quantFund.card.termFlexible')})},type:facts.days?"aiQuant.landing.quantFund.chipA":"aiQuant.quantFund.card.termFlexible"}))
export {strategies} from './mock/catalog.js'
export const navGroups=[{label:"common.trade",items:[["trade.pages.delivery","common.optionsDesc",'/trade/options/BTCUSD','trending-up-down'],["trade.pages.perpetual","common.futuresDesc",'/trade/futures/BTCUSD','chart-candlestick'],["common.spotTrading","common.spotDesc",'/trade/spot/BTCUSD','coins']]},{label:"common.finance",path:'/earn',items:[["assets.todayPnl.earn","common.earnDesc",'/earn/simple','piggy-bank'],['C2C',"common.c2cDesc",'/c2c/buy','users'],["common.loan","common.loanDesc",'/earn/loan','hand-coins']]},{label:"aiQuant.landing.eyebrow",path:'/ai-quant',items:[["aiQuant.landing.strategy.name","common.aiQuantStrategyDesc",'/ai-quant/strategy','bot'],["aiQuant.landing.quantFund.name","common.aiQuantQuantFundDesc",'/ai-quant/quant-fund','briefcase']]}]
export const fmt = n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:Math.abs(Number(n))>=100?2:Math.abs(Number(n))>=1?5:8})
export const path = p=>p
