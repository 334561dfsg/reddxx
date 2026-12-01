<script setup>
// 理财 user-progress data and commands for UserProgressPanel (user decision, 2026-12-01), used by the per-UID page opened from the user list.
import {computed} from 'vue'
import UserProgressPanel from './UserProgressPanel.vue'
import {mockLatency} from '../../../shared/mockLatency.js'
import {earnAdmin} from '../../../admin/state/earn.js'
import {dateText, earnFundingProgress, money, removeEarnUserProgress, setEarnUserProgress} from '../../../admin/domain/earn.js'

defineProps({userId: {type: String, required: true}})
const products = computed(() => [...earnAdmin.products].sort((a, b) => b.sort - a.sort).map(p => {
  const funding = earnFundingProgress(p)
  return {id: p.id, name: p.name, sub: `${p.id} · ${p.days ? p.days + ' 天' : '活期'}`, symbol: p.symbol, quota: Number(p.quota),
    realPercent: Math.min(100, funding.percent), realRemaining: Math.max(0, funding.remaining), version: p.version, entries: p.restrictions || []}
}))
async function save(args) { await mockLatency(); setEarnUserProgress(earnAdmin, args) }
async function remove(args) { await mockLatency(); removeEarnUserProgress(earnAdmin, args) }
</script>
<template>
 <UserProgressPanel id-prefix="earn-user-progress" :user-id="userId" product-noun="理财产品" :products="products" :save="save" :remove="remove" :format-amount="money" :format-time="dateText"/>
</template>
