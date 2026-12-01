<script setup>
// AI 金融 → 用户专属进度 (user decision, 2026-12-01). The entries live on each product (restrictions) and change
// one at a time through the setUserProgress / removeUserProgress commands; see UserProgressPanel.
import {computed} from 'vue'
import PageShell from '../earn/EarnPageShell.vue'
import UserProgressPanel from '../earn/UserProgressPanel.vue'
import {useQuantFundFeed, quantFundCommand, errorText} from '../../../shared/quantFund/client.js'
import {realProgress, remainingQuota} from '../../../shared/quantFund/domain.js'

const {state} = useQuantFundFeed()
const products = computed(() => [...state.value.products].sort((a, b) => b.sortOrder - a.sortOrder).map(p => ({
  id: p.productId, name: p.name, sub: p.code === p.productId ? p.code : `${p.code} · ${p.productId}`, symbol: 'USDT', quota: p.totalQuota,
  realPercent: realProgress(state.value, p), realRemaining: remainingQuota(state.value, p), version: p.version, entries: p.restrictions || [],
})))
const userName = uid => state.value.profiles?.[uid]?.name || ''
const run = async (action, args) => { try { await quantFundCommand(action, args) } catch (error) { throw new Error(errorText(error)) } }
const save = args => run('setUserProgress', args)
const remove = args => run('removeUserProgress', args)
const formatTime = value => (value ? new Date(value).toLocaleString('zh-CN', {hour12: false}) : '—')
</script>
<template>
 <PageShell>
  <UserProgressPanel id-prefix="qf-user-progress" product-noun="AI 金融产品" :products="products" :user-name="userName" :save="save" :remove="remove" :format-time="formatTime"/>
 </PageShell>
</template>
