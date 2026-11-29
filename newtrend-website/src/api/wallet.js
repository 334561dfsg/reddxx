// Wallet/assets API used by pages: the service bound to the site's valuation (account values and price snapshot).
// See ./walletService.js for the endpoint each function stands in for.
import {accountValues, accountHoldings} from '../server/accountValue.js'
import {changesFor, trackChanges} from '../server/accountChanges.js'
import {priceOf} from '../mock/prices.js'
import {createWalletApi} from './walletService.js'
import {errorKey} from './transport.js'

// The fund password is off for now (user decision 2026-11-29): withdrawals are not checked against it. To restore it,
// pass `fundPassword: fundPasswordStore` (./fundPassword.js) here and the 安全中心 card in ProfileSecurity.vue.
export const {getAssetsOverview, getWalletDetail, listWalletRecords, listAccountChanges, transferFunds, checkWithdrawal, requestWithdrawal, submitDepositVoucher, claimDemoFunds, spendFunds, listFlashAssets, quoteFlashExchange, flashExchange} = createWalletApi({accountValues, accountHoldings, priceOf, trackChanges, accountChanges: changesFor})

/** Locale key for a wallet rejection (validation codes are keys already; transport failures are generic). */
export const walletErrorKey = error => errorKey(error)
