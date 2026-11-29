<script setup>
import {useAmountMask} from '../composables/useAmountMask.js'
import {money} from '../utils/format.js'
import {computed,watch} from 'vue'
import {useRoute,useRouter} from 'vue-router'
import {path} from '../data'
import {session,openModal} from '../session'
import Skeleton from '../components/ui/Skeleton.vue'
import RequestState from '../components/ui/RequestState.vue'
import AssetRecords from '../components/assets/AssetRecords.vue'
import {getAssetsOverview,claimDemoFunds,walletErrorKey} from '../api/wallet.js'
import {useRequest,useMutation,invalidate} from '../composables/useRequest.js'
import {isDemo} from '../utils/accountMode.js'
import {message} from 'ant-design-vue'
import {t} from '../i18n'
import LineIcon from '../components/ui/LineIcon.vue'
import {WALLETS,walletShare} from '../utils/assetWallets.js'
import '../styles/asset-wallets.css'
import Icon from '../components/Icon.vue'
import Spinner from '../components/ui/Spinner.vue'
const route=useRoute(),router=useRouter()
const section=computed(()=>route.params.section==='overview'?'':route.params.section||'')
// Transfer is a dialog over the overview. /assets/transfer (header menu, old links) lands on the overview and opens it;
// the route is replaced first because the overlay closes on route changes.
const openTransfer=()=>openModal('transfer','assets.transfer')
watch(section,async value=>{if(value!=='transfer')return;await router.replace(path('/assets'));openTransfer()},{immediate:true})
// Overview (account values, balances, prices) for the current mode; it reflects every domain's holdings, so any
// module's mutation refreshes it. Labels stay while values are skeletons. Each wallet opens its coin list
// (/assets/wallet/:wallet, user decision 2026-11-29); records are their own secondary page.
const overview=useRequest(()=>getAssetsOverview(session.mode),{key:()=>session.mode,tags:['wallet','earn','quantFund','strategy','c2c']})
const ready=computed(()=>overview.status.value==='ready')
const accountValues=computed(()=>overview.data.value?.accounts||{})
const total=computed(()=>overview.data.value?.total||0)
const {hidden,toggle,masked}=useAmountMask('••••')
// Demo account: no deposit or withdrawal; 獲得資產 credits simulated USDT (one claim at a time, toast per attempt).
const claim=useMutation(claimDemoFunds)
async function claimFunds(){
 try{const result=await claim.run({mode:session.mode});if(!result)return;invalidate('wallet');message.success(t('assets.demoClaim.success',{amount:money(result.amount),symbol:result.symbol}))}
 catch(cause){message.error(t(walletErrorKey(cause),cause?.params||{}))}
}
</script>

<template>
<div class="page-wrap assets-page">
 <AssetRecords v-if="section==='records'"/>
 <template v-else>
  <h1 class="sr-only">{{ $t('assets.pageTitle') }}</h1>
  <section class="card account-overview" :aria-label="$t('assets.totalAssets')">
   <div class="summary-line">
    <span>{{ $t("assets.totalAssets") }}<button class="icon-button" :aria-label="$t('common.assetsMenu.hideBalance')" :aria-pressed="hidden" @click="toggle">◉</button></span>
    <span class="tag-chip">{{ $t(session.mode) }}{{ $t("profile.groupAccount") }}</span>
   </div>
   <span v-if="!ready&&overview.status.value!=='error'" role="status" class="sr-only">{{ $t('common.loading') }}</span>
   <div class="asset-total"><template v-if="ready">{{ masked(money(total),'••••••') }}</template><Skeleton v-else inline width="220px"/><small> USDT</small></div>
   <div class="asset-today"><span class="muted">{{ $t("assets.todayProfit") }}</span><span class="positive">0.00 (0.00%)</span></div>
   <div class="asset-actions">
    <template v-if="!isDemo(session.mode)">
     <RouterLink :to="path('/deposit')"><Icon name="wallet" green/>{{ $t("assets.deposit") }}</RouterLink>
     <RouterLink :to="path('/withdraw')"><Icon name="arrow-right"/>{{ $t("assets.typeWithdraw") }}</RouterLink>
    </template>
    <button v-else type="button" :disabled="claim.pending.value" :aria-busy="claim.pending.value||undefined" @click="claimFunds"><Spinner v-if="claim.pending.value"/><Icon v-else name="wallet" green/>{{ $t("assets.demoClaim.action") }}</button>
    <button type="button" aria-haspopup="dialog" @click="openModal('flash-exchange','assets.convert.title')"><Icon name="coins"/>{{ $t("assets.convert.title") }}</button>
    <button type="button" aria-haspopup="dialog" @click="openTransfer"><Icon name="trending-up-down"/>{{ $t("assets.transfer") }}</button>
    <RouterLink :to="path('/assets/records')"><Icon name="layers"/>{{ $t("assets.history") }}</RouterLink>
   </div>
  </section>
  <section class="card asset-wallets" aria-labelledby="asset-wallets-title">
   <div class="summary-line"><h2 id="asset-wallets-title">{{ $t("assets.distribution.title") }}</h2><span class="mini-label">USDT</span></div>
   <div class="asset-wallet-bar" aria-hidden="true"><template v-if="ready&&total>0"><span v-for="(w,i) in WALLETS" v-show="accountValues[w.key]>0" :key="w.id" :class="'tone-'+i" :style="{flexGrow:accountValues[w.key]}"></span></template></div>
   <RequestState v-if="overview.status.value==='error'" :status="overview.status.value" :error="overview.error.value" @retry="overview.refresh"/>
   <ul v-else class="asset-wallet-list">
    <li v-for="(w,i) in WALLETS" :key="w.id">
     <RouterLink :to="path('/assets/wallet/'+w.id)" class="asset-wallet-link">
      <span class="asset-wallet-head">
       <span class="asset-wallet-name"><span class="asset-wallet-dot" :class="'tone-'+i" aria-hidden="true"></span>{{ $t(w.key) }}</span>
       <span class="asset-wallet-share"><template v-if="ready">{{ walletShare(accountValues[w.key],total) }}%</template><Skeleton v-else inline width="36px"/></span>
       <LineIcon name="chevron-right" class="asset-wallet-chevron" aria-hidden="true"/>
      </span>
      <span class="asset-wallet-value"><template v-if="ready">{{ masked(money(accountValues[w.key])) }}</template><Skeleton v-else inline width="120px"/><small>USDT</small></span>
     </RouterLink>
    </li>
   </ul>
  </section>
 </template>
</div>
</template>
