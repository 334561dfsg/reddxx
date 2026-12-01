<script setup>
// AI 金融 user-progress data and commands for UserProgressPanel (user decision, 2026-12-01). Used by the
// 用户专属进度 menu page and by the per-UID page opened from the user list.
import {computed} from 'vue'
import UserProgressPanel from '../earn/UserProgressPanel.vue'
import {useQuantFundFeed, quantFundCommand, errorText} from '../../../shared/quantFund/client.js'
import {realProgress, remainingQuota} from '../../../shared/quantFund/domain.js'

defineProps({fixedUserId: {type: String, default: ''}})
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
 <UserProgressPanel id-prefix="qf-user-progress" product-noun="AI 金融产品" :fixed-user-id="fixedUserId" :products="products" :user-name="userName" :save="save" :remove="remove" :format-time="formatTime"/>
</template>
