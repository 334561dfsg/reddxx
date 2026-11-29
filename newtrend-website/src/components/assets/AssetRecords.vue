<script setup>
import {computed,ref,watch} from 'vue'
import {fmt,path} from '../../data'
import {t} from '../../i18n'
import {session} from '../../session'
import {MODES,MODE_DEMO} from '../../utils/accountMode.js'
import {fundDate} from '../../utils/quantFund'
import {WALLETS} from '../../utils/assetWallets.js'
import {CHANGE_TYPES,filterAccountChanges,changeSymbols} from '../../utils/accountChangeTypes.js'
import {listAccountChanges} from '../../api/wallet.js'
import {useRequest} from '../../composables/useRequest.js'
import {useFinancePagination} from '../../composables/useFinancePagination.js'
import {useMediaQuery} from '../../composables/useMediaQuery.js'
import BackLink from '../ui/BackLink.vue'
import EmptyState from '../ui/EmptyState.vue'
import NtSelect from '../ui/NtSelect.vue'
import BottomSheet from '../ui/BottomSheet.vue'
import LineIcon from '../ui/LineIcon.vue'
import RequestState from '../ui/RequestState.vue'
import Skeleton from '../ui/Skeleton.vue'
import FinancePagination from '../FinancePagination.vue'
import '../../styles/earn-portfolio.css'

// 資金記錄 (/assets/records) as account change records (user decision 2026-11-29, following the reference
// Account Change Records): filters for account role (真實 / 模擬, defaulting to the session mode), change type,
// account and coin; a table on desktop (role, type, account, coin, signed change, balance after, time) that becomes
// one card per entry on phones, with load-on-scroll paging. Entries come from the account change ledger
// (server/accountChanges.js), one per account and coin whose balance moved.
const role=ref(session.mode),type=ref('all'),account=ref('all'),symbol=ref('all')
watch(()=>session.mode,mode=>{role.value=mode})
const request=useRequest(()=>listAccountChanges(role.value),{key:()=>role.value,tags:['wallet','earn','quantFund','strategy','c2c']})
const ready=computed(()=>request.status.value==='ready')
const entries=computed(()=>request.data.value||[])
const filtered=computed(()=>filterAccountChanges(entries.value,{type:type.value,account:account.value,symbol:symbol.value}))
const {page,total,shown}=useFinancePagination(filtered)
watch([role,type,account,symbol],()=>{page.value=1})
const roleLabel=mode=>t(mode===MODE_DEMO?'common.demo.account':'common.demo.realAccount')
const withAll=options=>[{value:'all',label:t('assets.walletLog.all')},...options]
const roleOptions=computed(()=>MODES.map(mode=>({value:mode,label:roleLabel(mode)})))
const typeOptions=computed(()=>withAll(CHANGE_TYPES.map(value=>({value,label:t('assets.changes.types.'+value)}))))
const accountOptions=computed(()=>withAll(WALLETS.map(w=>({value:w.key,label:t(w.key)}))))
const symbolOptions=computed(()=>withAll(changeSymbols(entries.value).map(value=>({value,label:value}))))
// Phones (user feedback 2026-11-29): the filters stay out of the list; the top bar's filter button (with a dot while
// any filter differs from its default) opens a bottom sheet with the same four dropdowns (user feedback 2026-11-29: no
// option chips). Choices there are a draft: 確定 applies
// them, 重置 restores the defaults in the draft, × discards it.
const phone=useMediaQuery('(max-width: 767px)')
const sheetOpen=ref(false),draft=ref({})
const activeCount=computed(()=>(role.value!==session.mode)+(type.value!=='all')+(account.value!=='all')+(symbol.value!=='all'))
// Dropdowns inside the sheet render in its native dialog (top layer), not behind it.
const popupHost=trigger=>trigger.closest('dialog')||document.body
function openFilters(){draft.value={role:role.value,type:type.value,account:account.value,symbol:symbol.value};sheetOpen.value=true}
function resetDraft(){draft.value={role:session.mode,type:'all',account:'all',symbol:'all'}}
function applyFilters(){role.value=draft.value.role;type.value=draft.value.type;account.value=draft.value.account;symbol.value=draft.value.symbol;sheetOpen.value=false}
const signed=value=>(value>0?'+':'')+fmt(value)
const FILTERS=[
 {id:'role',label:'assets.changes.role',model:role,options:roleOptions,search:false},
 {id:'type',label:'assets.changes.type',model:type,options:typeOptions,search:true},
 {id:'account',label:'assets.changes.account',model:account,options:accountOptions,search:false},
 {id:'symbol',label:'assets.changes.symbol',model:symbol,options:symbolOptions,search:true},
]
</script>

<template>
<div class="asset-records">
 <BackLink :to="path('/assets')" :title="$t('assets.fundRecords')">{{ $t('assets.walletLog.back') }}<template v-if="phone" #action><button type="button" class="asset-record-filter-button" aria-haspopup="dialog" :aria-expanded="sheetOpen" :aria-label="activeCount?$t('assets.changes.filterActive',{count:activeCount}):$t('assets.changes.filterTitle')" @click="openFilters"><LineIcon name="filter" aria-hidden="true"/><span v-if="activeCount" class="asset-record-filter-dot" aria-hidden="true"></span></button></template></BackLink>
 <h1>{{ $t('assets.fundRecords') }}</h1>
 <div v-if="!phone" class="asset-record-filters" role="group" :aria-label="$t('assets.walletLog.filter')">
  <div v-for="f in FILTERS" :key="f.id" class="asset-record-filter">
   <span :id="'record-filter-'+f.id">{{ $t(f.label) }}</span>
   <NtSelect variant="dialog" :value="f.model.value" class="asset-record-select" popup-class-name="asset-record-select-popup" :aria-labelledby="'record-filter-'+f.id" :show-search="f.search" option-filter-prop="label" :options="f.options.value" @update:value="value=>f.model.value=value"/>
  </div>
 </div>
 <BottomSheet v-if="phone" v-model:open="sheetOpen" :title="$t('assets.changes.filterTitle')" class="asset-record-sheet">
  <div v-for="f in FILTERS" :key="f.id" class="asset-record-sheet-field">
   <span :id="'record-sheet-'+f.id">{{ $t(f.label) }}</span>
   <NtSelect variant="dialog" :value="draft[f.id]" class="asset-record-select" popup-class-name="asset-record-select-popup" :get-popup-container="popupHost" :aria-labelledby="'record-sheet-'+f.id" :show-search="false" :options="f.options.value" @update:value="value=>draft[f.id]=value"/>
  </div>
  <div class="asset-record-sheet-actions"><button type="button" class="secondary-button" @click="resetDraft">{{ $t('assets.changes.reset') }}</button><button type="button" class="primary-button" @click="applyFilters">{{ $t('assets.changes.apply') }}</button></div>
 </BottomSheet>
 <RequestState v-if="request.status.value==='error'" :status="request.status.value" :error="request.error.value" @retry="request.refresh"/>
 <EmptyState v-else-if="ready&&!filtered.length" class="asset-record-empty" :text="$t('assets.ui.noRecordsYet')"/>
 <div v-else class="asset-record-table">
  <span v-if="!ready" role="status" class="sr-only">{{ $t('common.loading') }}</span>
  <table>
   <thead><tr>
    <th scope="col">{{ $t('assets.changes.role') }}</th><th scope="col">{{ $t('assets.changes.type') }}</th><th scope="col">{{ $t('assets.changes.account') }}</th><th scope="col">{{ $t('assets.changes.symbol') }}</th>
    <th scope="col" class="num">{{ $t('assets.changes.change') }}</th><th scope="col" class="num">{{ $t('assets.changes.balance') }}</th><th scope="col" class="end">{{ $t('assets.walletLog.time') }}</th>
   </tr></thead>
   <tbody v-if="!ready" aria-hidden="true">
    <tr v-for="n in 6" :key="n" class="asset-record-skeleton"><td><Skeleton inline width="64px"/></td><td><Skeleton inline width="72px"/></td><td><Skeleton inline width="56px"/></td><td><Skeleton inline width="40px"/></td><td class="num"><Skeleton inline width="80px"/></td><td class="num"><Skeleton inline width="80px"/></td><td class="end"><Skeleton inline width="112px"/></td></tr>
   </tbody>
   <tbody v-else>
    <tr v-for="e in shown" :key="e.id">
     <td class="asset-record-role">{{ roleLabel(role) }}</td>
     <td class="asset-record-kind"><strong>{{ $t('assets.changes.types.'+e.type) }}</strong></td>
     <td :data-label="$t('assets.changes.account')">{{ $t(e.account) }}</td>
     <td class="asset-record-symbol" :data-label="$t('assets.changes.symbol')">{{ e.symbol }}</td>
     <td class="num asset-record-change"><span class="asset-mono" :class="e.change>0?'positive':'negative'">{{ signed(e.change) }}</span></td>
     <td class="num" :data-label="$t('assets.changes.balance')"><span class="asset-mono">{{ fmt(e.balance) }}</span></td>
     <td class="end" :data-label="$t('assets.walletLog.time')">{{ fundDate(e.createdAt,true) }}</td>
    </tr>
   </tbody>
  </table>
  <FinancePagination v-if="ready" v-model:page="page" :total="total" scroll/>
 </div>
</div>
</template>
