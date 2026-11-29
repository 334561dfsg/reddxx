<script setup>
import QuantAmbient from '../components/quant/QuantAmbient.vue'
import StrategyStatsPage from '../components/strategy/StrategyStatsPage.vue'
import {computed} from 'vue'
import {useRoute} from 'vue-router'
import {path} from '../data'
import {openModal,session} from '../session'
import {strategyFilters as filters} from '../server/strategyPortfolio'
import {getMyStrategies,listStrategyTemplates} from '../api/strategy.js'
import {useRequest} from '../composables/useRequest.js'
import RequestState from '../components/ui/RequestState.vue'
import Skeleton from '../components/ui/Skeleton.vue'
import NotFound from './NotFound.vue'
import {filterStrategies,pickFeatured} from '../utils/strategyTemplates'
import MyStrategies from '../components/strategy/MyStrategies.vue'
import {t} from '../i18n'
import StrategyCard from '../components/strategy/StrategyCard.vue'
import RecordFilter from '../components/RecordFilter.vue'
import Icon from '../components/Icon.vue'
import ChannelSectionSwitch from '../components/ui/ChannelSectionSwitch.vue'
import '../styles/quant-fidelity.css'
import '../styles/strategy-fidelity.css'
import '../styles/quant-system.css'
const route=useRoute(),mine=computed(()=>route.params.id==='mine'),recordId=computed(()=>route.params.recordId||'')
// Catalogue (list view only) and the current mode's account (records, balance, daily stats). Both poll while shown so
// admin changes (listing, review, force stop, generated P&L) appear without a reload.
const wantsCatalog=computed(()=>!mine.value&&!recordId.value)
const catalog=useRequest(()=>wantsCatalog.value?listStrategyTemplates():Promise.resolve([]),{key:wantsCatalog,tags:['strategy'],poll:5000})
const mineRequest=useRequest(()=>getMyStrategies(session.mode),{key:()=>session.mode,tags:['strategy'],poll:3000})
const strategyCatalog=computed(()=>catalog.data.value||[])
const catalogReady=computed(()=>catalog.status.value==='ready')
const account=computed(()=>mineRequest.data.value)
// Stats page: not-found only once the account has loaded and has no such record.
const statsRecord=computed(()=>account.value?.records.find(item=>item.id===recordId.value)||null)
const statsMissing=computed(()=>Boolean(recordId.value)&&mineRequest.status.value==='ready'&&!statsRecord.value)
const visible=computed(()=>filterStrategies(strategyCatalog.value,filters.style,filters.market,filters.sort))
const sortOptions=computed(()=>['sharpe','winRate','minCapital','period'].flatMap(key=>['desc','asc'].map(order=>({value:`${key}_${order}`,label:t(`aiQuant.templates.sortBy.${key}_${order}`)}))))
const featured=computed(()=>pickFeatured(strategyCatalog.value))
const sections=computed(()=>[
 {to:path('/ai-quant/strategy'),label:t('aiQuant.nav.strategy'),icon:'bot',active:!mine.value},
 {to:path('/ai-quant/strategy/mine'),label:t('aiQuant.nav.myStrategies'),icon:'chart-candlestick',active:mine.value},
])
function subscribe(product){
 openModal('strategy-subscribe',{key:'aiQuant.create.title',params:{name:product.name}},product)
}
function detail(product){openModal('strategy-detail','aiQuant.detail.title',product)}
</script>
<template>
<div class="strategy-page"><QuantAmbient/>
<NotFound v-if="statsMissing"/><div v-else-if="recordId&&mineRequest.status.value==='error'" class="strategy-container strategy-stats-page"><RequestState :status="mineRequest.status.value" :error="mineRequest.error.value" class="strategy-request-frame" @retry="mineRequest.refresh"/></div><StrategyStatsPage v-else-if="recordId" :record="statsRecord"/><template v-else>
 <div class="strategy-container">
  <ChannelSectionSwitch class="strategy-nav" :items="sections" :aria-label="$t('aiQuant.nav.ariaLabel')"/>
 </div>
 <template v-if="!mine">
 <!-- No hero (user decision 2026-11-29): the page opens on 今日精選; the title stays for assistive technology. -->
 <h1 class="sr-only">{{ $t('aiQuant.nav.strategy') }}</h1>
 <section class="strategy-featured-section"><div class="strategy-container"><h2>{{ $t('aiQuant.sections.featured') }}</h2><p class="strategy-section-description">{{ $t('aiQuant.spotlight.subtitle') }}</p><RequestState v-if="catalog.status.value==='error'" :status="catalog.status.value" :error="catalog.error.value" class="strategy-request-frame" @retry="catalog.refresh"/><div v-else class="strategy-grid strategy-featured-grid"><template v-if="!catalogReady"><span role="status" class="sr-only">{{ $t('common.loading') }}</span><div v-for="n in 3" :key="n" class="sc-card sc-featured sc-skeleton-featured" aria-hidden="true"><div class="sc-skeleton-row"><Skeleton width="44px" height="44px" round/><div class="sc-skeleton-lines"><Skeleton width="140px" height="20px"/><Skeleton width="180px" height="22px"/></div></div><div class="sc-skeleton-lines"><Skeleton/><Skeleton width="70%"/></div><div class="sc-skeleton-grid"><Skeleton v-for="c in 4" :key="c" height="44px"/></div><Skeleton height="44px" class="sc-skeleton-button"/></div></template><StrategyCard v-else v-for="product in featured" :key="product.id" :product="product" featured @detail="detail" @subscribe="subscribe"/></div></div></section>
 <section id="templates" class="strategy-catalog-section"><div class="strategy-container"><h2>{{ $t('aiQuant.templates.title') }}</h2><p class="strategy-section-description">{{ $t('aiQuant.templates.subtitle') }}</p><div class="strategy-filters"><div class="strategy-filter-group"><span>{{ $t('aiQuant.templates.filterByStyle') }}</span><button v-for="value in ['', 'conservative','balanced','aggressive']" :key="value" :aria-pressed="filters.style===(value?'aiQuant.style.'+value:'')" @click="filters.style=value?'aiQuant.style.'+value:''">{{ $t(value?'aiQuant.style.'+value:'aiQuant.templates.filterAll') }}</button></div><div class="strategy-filter-group"><span>{{ $t('aiQuant.templates.filterByMarket') }}</span><button v-for="value in ['', 'crypto','stock','forex','indices']" :key="value" :aria-pressed="filters.market===(value?'aiQuant.market.'+value:'')" @click="filters.market=value?'aiQuant.market.'+value:''">{{ $t(value?'aiQuant.market.'+value:'aiQuant.templates.filterAll') }}</button></div><div class="strategy-sort"><span>{{ $t('aiQuant.templates.sortBy.label') }}</span><RecordFilter id="strategy-sort" v-model="filters.sort" variant="field" :label="$t('aiQuant.templates.sortBy.label')" :options="sortOptions"/></div></div><div v-if="catalog.status.value!=='error'" class="strategy-grid"><template v-if="!catalogReady"><div v-for="n in 9" :key="n" class="sc-card sc-catalog sc-skeleton-catalog" aria-hidden="true"><Skeleton width="60%" height="20px"/><div class="sc-skeleton-row"><Skeleton width="64px" height="22px"/><Skeleton width="64px" height="22px"/><Skeleton width="56px" height="22px"/></div><div class="sc-skeleton-row"><Skeleton width="72px" height="40px"/><Skeleton width="72px" height="40px"/></div><Skeleton width="85%"/><Skeleton height="48px"/><Skeleton height="40px"/><Skeleton height="32px"/></div></template><StrategyCard v-else v-for="product in visible" :key="product.id" :product="product" @detail="detail" @subscribe="subscribe"/><div v-if="visible.length||!catalogReady" class="strategy-guide"><span class="strategy-guide-icon" aria-hidden="true"><Icon name="shield"/></span><div><h3>{{ $t('aiQuant.templates.guideCard.title') }}</h3><p>{{ $t('aiQuant.templates.guideCard.description') }}</p></div><RouterLink class="strategy-outline" :to="path('/ai-quant/quant-fund')">{{ $t('aiQuant.templates.guideCard.cta') }}<Icon name="arrow-right"/></RouterLink></div></div><p v-if="catalogReady&&!visible.length" class="strategy-empty">{{ $t('aiQuant.templates.empty') }}</p></div></section>
 <aside class="strategy-container strategy-risk"><Icon name="shield"/><div><strong>{{ $t('aiQuant.risk.title') }}</strong><p>{{ $t('aiQuant.risk.body') }}</p></div></aside>
 </template>
 <div v-else class="strategy-container strategy-mine"><MyStrategies :account="account" :status="mineRequest.status.value" :error="mineRequest.error.value" @retry="mineRequest.refresh"/></div>
</template>
</div>
</template>
<style>.sc-skeleton-featured,.sc-skeleton-catalog{display:flex;flex-direction:column;gap:16px;pointer-events:none;box-sizing:border-box;overflow:hidden}.sc-skeleton-featured{height:329px}.sc-skeleton-catalog{height:414px}.sc-skeleton-row{display:flex;gap:12px;align-items:center}.sc-skeleton-lines{display:grid;gap:8px;flex:1;min-width:0}.sc-skeleton-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.sc-skeleton-button{margin-top:auto;border-radius:var(--nt-radius-pill)}.strategy-request-frame.nt-request-error{border:1px solid var(--nt-surface-2);border-radius:32px;background:#14161a}</style>
