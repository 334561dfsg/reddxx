// Earn API used by pages: the service bound to the site catalogue, whose product `name` getter follows the
// current language. See ./earnService.js for the endpoint each function stands in for.
import {products} from '../data.js'
import {createEarnApi} from './earnService.js'
import {trackChanges} from '../server/accountChanges.js'
import {DEMO_UID} from '../account.js'

export const {listEarnProducts, getEarnProduct, getEarnPortfolio, getEarnHolding, getEarnSubscriptionContext, subscribeEarn, redeemEarn} = createEarnApi(products, {trackChanges, uid: DEMO_UID})
