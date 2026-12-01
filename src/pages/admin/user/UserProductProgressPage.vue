<script setup>
// 产品专属进度 for one UID (user decision, 2026-12-01): opened from the user list 更多 drawer. Lists every 理财 or
// AI 金融 product with its original progress and this user's exclusive progress; each row sets or clears it. The
// entries are the same ones the 用户专属进度 menu pages manage (each change is a versioned, logged command).
import {computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {Button, Tabs, TabPane} from 'ant-design-vue'
import {ArrowLeftOutlined} from '@ant-design/icons-vue'
import EarnPageShell from '../earn/EarnPageShell.vue'
import EarnUserProgressPanel from '../earn/EarnUserProgressPanel.vue'
import QuantFundUserProgressPanel from '../quantFund/QuantFundUserProgressPanel.vue'

const route = useRoute()
const router = useRouter()
const uid = computed(() => String(route.params.uid || ''))
const type = computed(() => (route.query.type === 'quant-fund' ? 'quant-fund' : 'earn'))
const switchType = key => router.replace({query: {...route.query, type: key}})
const back = () => (window.history.state?.back ? router.back() : router.push('/admin/users/list'))
</script>

<template>
 <EarnPageShell :title="`UID ${uid} - 产品专属进度设置`">
  <template #extra><Button aria-label="返回用户列表" @click="back"><template #icon><ArrowLeftOutlined/></template>返回</Button></template>
  <Tabs :active-key="type" class="user-product-progress-tabs" @change="switchType">
   <TabPane key="earn" tab="理财产品"/>
   <TabPane key="quant-fund" tab="AI 金融产品"/>
  </Tabs>
  <EarnUserProgressPanel v-if="type === 'earn'" :fixed-user-id="uid"/>
  <QuantFundUserProgressPanel v-else :fixed-user-id="uid"/>
 </EarnPageShell>
</template>

<style scoped>
.user-product-progress-tabs :deep(.ant-tabs-nav){margin-bottom:0}
</style>
