<script setup>
import '../styles/asset-wallets.css'
import {computed,ref,watch} from 'vue'
import {useRoute} from 'vue-router'
import {path,fmt} from '../data'
import {money} from '../utils/format.js'
import {session,openModal} from '../session'
import {isDemo} from '../utils/accountMode.js'
import {walletById,walletShare,filterWalletRows} from '../utils/assetWallets.js'
import {getWalletDetail} from '../api/wallet.js'
import {useRequest} from '../composables/useRequest.js'
import {useAmountMask} from '../composables/useAmountMask.js'
import BackLink from '../components/ui/BackLink.vue'
import EmptyState from '../components/ui/EmptyState.vue'
import RequestState from '../components/ui/RequestState.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import LineIcon from '../components/ui/LineIcon.vue'
import Coin from '../components/Coin.vue'

// One wallet of the asset centre (/assets/wallet/:wallet, user decision 2026-11-29): its value and share of the
// total, its shortcuts, then every coin it holds with the wallet's own breakdown columns (accountValue.js). Desktop
// shows a table; phones (≤767px) one card per coin. The route constrains :wallet, so the wallet always exists.
const route=useRoute()
const wallet=computed(()=>walletById(route.params.wallet))
const request=useRequest(()=>getWalletDetail(session.mode,wallet.value.key),{key:()=>session.mode+'|'+wallet.value.id,tags:['wallet','earn','quantFund','strategy','c2c']})
const ready=computed(()=>request.status.value==='ready')
const detail=computed(()=>request.data.value)
const query=ref(''),hideZero=ref(false)
watch(()=>wallet.value.id,()=>{query.value='';hideZero.value=false})
const rows=computed(()=>filterWalletRows(detail.value?.rows||[],{query:query.value,hideZero:hideZero.value}))
const held=computed(()=>(detail.value?.rows||[]).filter(row=>row.amount>0).length)
const {hidden,toggle,masked}=useAmountMask('••••')
const real=computed(()=>!isDemo(session.mode))
const openTransfer=()=>openModal('transfer','assets.transfer')
</script>

<template>
<div class="page-wrap assets-page asset-wallet-page">
 <BackLink :to="path('/assets')" :title="$t(wallet.key)">{{ $t('assets.walletLog.back') }}</BackLink>
 <section class="card account-overview asset-wallet-summary" :aria-labelledby="'wallet-title'">
  <div class="summary-line">
   <h1 id="wallet-title">{{ $t(wallet.key) }}</h1>
   <button type="button" class="asset-wallet-eye" :aria-label="$t('common.assetsMenu.hideBalance')" :aria-pressed="hidden" @click="toggle"><LineIcon :name="hidden?'eye-off':'eye'"/></button>
  </div>
  <span v-if="!ready&&request.status.value!=='error'" role="status" class="sr-only">{{ $t('common.loading') }}</span>
  <div class="asset-total"><template v-if="ready">{{ masked(money(detail.value),'••••••') }}</template><Skeleton v-else inline width="200px"/><small> USDT</small></div>
  <p class="asset-wallet-meta"><span>{{ $t('assets.wallets.share') }} <strong><template v-if="ready">{{ walletShare(detail.value,detail.total) }}%</template><Skeleton v-else inline width="40px"/></strong></span><span>{{ $t('assets.wallets.coinCount',{count:ready?held:'–'}) }}</span></p>
  <div class="asset-wallet-actions">
   <template v-if="wallet.id==='funding'">
    <template v-if="real"><RouterLink :to="path('/deposit')" class="primary">{{ $t('assets.deposit') }}</RouterLink><RouterLink :to="path('/withdraw')">{{ $t('assets.typeWithdraw') }}</RouterLink></template>
    <button type="button" aria-haspopup="dialog" @click="openModal('flash-exchange','assets.convert.title')">{{ $t('assets.convert.title') }}</button>
   </template>
   <button v-if="wallet.id==='funding'||wallet.id==='trading'" type="button" aria-haspopup="dialog" @click="openTransfer">{{ $t('assets.transfer') }}</button>
   <RouterLink v-for="link in wallet.links" :key="link.to" :to="path(link.to)">{{ $t(link.label) }}</RouterLink>
   <RouterLink :to="path('/assets/records')">{{ $t('assets.history') }}</RouterLink>
  </div>
 </section>

 <section class="card asset-wallet-coins" aria-labelledby="wallet-coins-title">
  <div class="asset-wallet-toolbar">
   <h2 id="wallet-coins-title">{{ $t('assets.wallets.coinsTitle') }}</h2>
   <label class="asset-wallet-search"><LineIcon name="search" aria-hidden="true"/><span class="sr-only">{{ $t('assets.wallets.search') }}</span><input v-model="query" type="search" :placeholder="$t('assets.wallets.search')" autocomplete="off"></label>
   <label class="asset-wallet-zero"><input v-model="hideZero" type="checkbox">{{ $t('assets.wallets.hideZero') }}</label>
  </div>
  <RequestState v-if="request.status.value==='error'" :status="request.status.value" :error="request.error.value" @retry="request.refresh"/>
  <EmptyState v-else-if="ready&&!rows.length" class="asset-wallet-empty" :text="$t(query||hideZero?'assets.wallets.noMatch':'assets.wallets.empty')"/>
  <table v-else class="asset-wallet-table">
   <thead><tr><th scope="col">{{ $t('assets.wallets.coin') }}</th><th scope="col" class="num">{{ $t('assets.wallets.total') }}</th><th v-for="part in wallet.parts" :key="part" scope="col" class="num">{{ $t('assets.wallets.parts.'+part) }}</th><th scope="col" class="num">{{ $t('assets.wallets.value') }}</th></tr></thead>
   <tbody v-if="!ready" aria-hidden="true">
    <tr v-for="n in 4" :key="n"><td><Skeleton inline width="88px"/></td><td class="num"><Skeleton inline width="72px"/></td><td v-for="part in wallet.parts" :key="part" class="num"><Skeleton inline width="64px"/></td><td class="num"><Skeleton inline width="72px"/></td></tr>
   </tbody>
   <tbody v-else>
    <tr v-for="row in rows" :key="row.symbol">
     <th scope="row"><span class="coin-label"><Coin :symbol="row.symbol"/>{{ row.symbol }}</span></th>
     <td class="num asset-wallet-amount" :data-label="$t('assets.wallets.total')">{{ masked(fmt(row.amount)) }}</td>
     <td v-for="part in wallet.parts" :key="part" class="num" :data-label="$t('assets.wallets.parts.'+part)">{{ masked(fmt(row.parts[part])) }}</td>
     <td class="num" :data-label="$t('assets.wallets.value')">≈ {{ masked(money(row.value)) }}</td>
    </tr>
   </tbody>
  </table>
 </section>
</div>
</template>
