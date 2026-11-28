<script setup>
import '../styles/asset-wallets.css'
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {path,fmt} from '../data'
import {money} from '../utils/format.js'
import {session} from '../session'
import {WALLETS,walletById,walletShare,filterWalletRows} from '../utils/assetWallets.js'
import {getWalletDetail} from '../api/wallet.js'
import {useRequest} from '../composables/useRequest.js'
import BackLink from '../components/ui/BackLink.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import RequestState from '../components/ui/RequestState.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import LineIcon from '../components/ui/LineIcon.vue'
import Coin from '../components/Coin.vue'
import {useMediaQuery} from '../composables/useMediaQuery.js'

// One wallet of the asset centre (/assets/wallet/:wallet, user decision 2026-11-29): its value and share of the
// total, then every coin it holds with the wallet's own breakdown columns (accountValue.js). No amount mask or
// shortcut buttons (user decision 2026-11-29: the overview has them). Desktop shows a table; phones (≤767px, app layout, user feedback 2026-11-29) only the
// total, share and a coin list (icon, symbol, amount, ≈ USDT) without the breakdown columns or search. 隱藏 0 餘額
// is offered only in the funding wallet: the others list held coins only (user decision 2026-11-29). The route constrains :wallet.
const route=useRoute()
const wallet=computed(()=>walletById(route.params.wallet))
const request=useRequest(()=>getWalletDetail(session.mode,wallet.value.key),{key:()=>session.mode+'|'+wallet.value.id,tags:['wallet','earn','quantFund','strategy','c2c']})
const ready=computed(()=>request.status.value==='ready')
const detail=computed(()=>request.data.value)
const query=ref(''),hideZero=ref(false)
watch(()=>wallet.value.id,()=>{query.value='';hideZero.value=false})
const tone=computed(()=>WALLETS.findIndex(w=>w.id===wallet.value.id))
const share=computed(()=>detail.value?walletShare(detail.value.value,detail.value.total):0)
const phone=useMediaQuery('(max-width: 767px)')
// Phones have no search box, so a query typed on a wider window does not filter there (it is kept for going back).
const rows=computed(()=>filterWalletRows(detail.value?.rows||[],{query:phone.value?'':query.value,hideZero:hideZero.value}))
</script>

<template>
<div class="page-wrap assets-page asset-wallet-page">
 <BackLink :to="path('/assets')" :title="$t(wallet.key)">{{ $t('assets.walletLog.back') }}</BackLink>
 <section class="card asset-wallet-summary" aria-labelledby="wallet-title">
  <h1 id="wallet-title"><span class="asset-wallet-dot" :class="'tone-'+tone" aria-hidden="true"></span>{{ $t(wallet.key) }}</h1>
  <span v-if="!ready&&request.status.value!=='error'" role="status" class="sr-only">{{ $t('common.loading') }}</span>
  <div class="asset-total"><template v-if="ready">{{ money(detail.value) }}</template><Skeleton v-else inline width="200px"/><small>USDT</small></div>
  <div class="asset-wallet-meta">
   <span>{{ $t('assets.wallets.share') }}</span><strong><template v-if="ready">{{ share }}%</template><Skeleton v-else inline width="40px"/></strong>
   <span class="asset-wallet-meter" aria-hidden="true"><span :class="'tone-'+tone" :style="{width:(ready?share:0)+'%'}"></span></span>
  </div>
 </section>

 <section class="card asset-wallet-coins" aria-labelledby="wallet-coins-title">
  <div class="asset-wallet-toolbar">
   <h2 id="wallet-coins-title">{{ $t('assets.wallets.coinsTitle') }}</h2>
   <label v-if="!phone" class="asset-wallet-search"><LineIcon name="search" aria-hidden="true"/><span class="sr-only">{{ $t('assets.wallets.search') }}</span><input v-model="query" type="search" :placeholder="$t('assets.wallets.search')" autocomplete="off"></label>
   <label v-if="wallet.id==='funding'" class="asset-wallet-zero"><input v-model="hideZero" type="checkbox">{{ $t('assets.wallets.hideZero') }}</label>
  </div>
  <RequestState v-if="request.status.value==='error'" :status="request.status.value" :error="request.error.value" @retry="request.refresh"/>
  <EmptyState v-else-if="ready&&!rows.length" class="asset-wallet-empty" :text="$t((query&&!phone)||hideZero?'assets.wallets.noMatch':'assets.wallets.empty')"/>
  <ul v-else-if="phone" class="asset-wallet-rows">
   <template v-if="!ready"><li v-for="n in 4" :key="n" class="asset-wallet-row-skeleton" aria-hidden="true"><Skeleton inline width="96px"/><Skeleton inline width="72px"/></li></template>
   <li v-for="row in rows" v-else :key="row.symbol" class="asset-wallet-row">
    <span class="coin-label"><Coin :symbol="row.symbol"/><strong>{{ row.symbol }}</strong></span>
    <span class="asset-wallet-row-amount" :class="{zero:!row.amount}"><strong>{{ fmt(row.amount) }}</strong><small>≈ {{ money(row.value) }} USDT</small></span>
   </li>
  </ul>
  <table v-else class="asset-wallet-table">
   <thead><tr><th scope="col" class="coin-col">{{ $t('assets.wallets.coin') }}</th><th scope="col" class="num">{{ $t('assets.wallets.total') }}</th><th v-for="part in wallet.parts" :key="part" scope="col" class="num">{{ $t('assets.wallets.parts.'+part) }}</th><th scope="col" class="num">{{ $t('assets.wallets.value') }}</th></tr></thead>
   <tbody v-if="!ready" aria-hidden="true">
    <tr v-for="n in 4" :key="n"><td><Skeleton inline width="88px"/></td><td class="num"><Skeleton inline width="72px"/></td><td v-for="part in wallet.parts" :key="part" class="num"><Skeleton inline width="64px"/></td><td class="num"><Skeleton inline width="72px"/></td></tr>
   </tbody>
   <tbody v-else>
    <tr v-for="row in rows" :key="row.symbol">
     <th scope="row"><span class="coin-label"><Coin :symbol="row.symbol"/><strong>{{ row.symbol }}</strong></span></th>
     <td class="num strong" :class="{zero:!row.amount}">{{ fmt(row.amount) }}</td>
     <td v-for="part in wallet.parts" :key="part" class="num" :class="{zero:!row.parts[part]}">{{ fmt(row.parts[part]) }}</td>
     <td class="num" :class="{zero:!row.value}"><span class="approx">≈</span> {{ money(row.value) }}</td>
    </tr>
   </tbody>
  </table>
 </section>
</div>
</template>
