<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Button, Card, Col, Descriptions, Drawer, Input, Row, Space, Statistic, Table, Tag, Tooltip, Typography, message, theme } from 'ant-design-vue'
import { CloseOutlined, ReloadOutlined } from '@ant-design/icons-vue'
import { useDialogLifecycle } from '../../composables/useDialogLifecycle.js'
import { earnAdmin } from '../../state/earn.js'
import { USER_ASSET_MODES, createUserAssetSnapshot } from '../../mock/userAssetSnapshot.js'
import { mockLatency } from '../../../shared/mockLatency.js'

// Read-only view of one user's real or simulated assets (page-memory mock), in a right Drawer (user decision,
// 2026-12-01). Shared layer lifecycle: no backdrop/Escape close, fixed header close button, body-only scrolling,
// focus returns to the trigger after the close animation.
const props = defineProps({
  open: Boolean,
  user: { type: Object, default: null },
  mode: { type: String, default: 'real' },
  returnFocus: { type: Object, default: null }
})
const emit = defineEmits(['close', 'closed'])
const { token } = theme.useToken()

const titleRef = ref(null)
const dialogRef = computed(() => titleRef.value?.closest('.ant-drawer-content'))
const { phase, layerStyle, requestDialogClose, onAfterEnter, onAfterLeave } = useDialogLifecycle({
  open: computed(() => props.open && Boolean(props.user)), dialogRef, initialFocusRef: titleRef,
  returnFocusRef: computed(() => props.returnFocus), requestClose: () => emit('close'),
})
function markDialog() { const el = dialogRef.value; if (!el) return; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'user-assets-title') }
async function afterOpenChange(open) { if (open) { markDialog(); await onAfterEnter() } else if (await onAfterLeave()) emit('closed') }

const snapshot = ref(null)
const refreshing = ref(false)
const tick = ref(0)
let requestToken = 0

const modeMeta = computed(() => USER_ASSET_MODES[props.mode] ?? USER_ASSET_MODES.real)
const build = () => {
  if (!props.user) return null
  return createUserAssetSnapshot({ user: props.user, mode: modeMeta.value.key, earnState: earnAdmin, tick: tick.value })
}
watch(() => [props.open, props.user?.id, props.mode], ([open]) => {
  requestToken++
  refreshing.value = false
  if (open) { tick.value = 0; coinQuery.value = ''; snapshot.value = build() }
}, { immediate: true })
onBeforeUnmount(() => { requestToken++ })

async function refresh() {
  if (refreshing.value || !props.user) return
  const ticket = ++requestToken
  refreshing.value = true
  try {
    await mockLatency()
    if (ticket !== requestToken) return
    tick.value += 1
    snapshot.value = build()
    message.success('资产已刷新')
  } catch (error) {
    if (ticket === requestToken) message.error(error?.message || '资产刷新失败，请重试')
  } finally {
    if (ticket === requestToken) refreshing.value = false
  }
}

const formatAmount = (value, precision = 8) => new Intl.NumberFormat('en-US', { maximumFractionDigits: precision }).format(Number(value) || 0)
const formatUsdt = value => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0)
const refreshedText = computed(() => snapshot.value ? new Date(snapshot.value.refreshedAt).toLocaleString('zh-CN', { hour12: false }) : '—')

// Coin search filters only the visible rows; 合计 stays the total of every coin. Kept across 刷新.
const coinQuery = ref('')
const platformRows = computed(() => {
  const query = coinQuery.value.trim().toUpperCase()
  return (snapshot.value?.platform.rows ?? []).filter(row => !query || row.coin.includes(query))
})
const platformColumns = [
  { title: '币种', dataIndex: 'coin', key: 'coin', width: 120 },
  { title: '余额', dataIndex: 'amount', key: 'amount', align: 'right', customRender: ({ record }) => formatAmount(record.amount, record.precision) },
  { title: 'USDT 估值', dataIndex: 'valueUsdt', key: 'valueUsdt', align: 'right', width: 180, customRender: ({ text }) => formatUsdt(text) }
]
</script>

<template>
  <Drawer :open="open && Boolean(user)" placement="right" width="880" :root-class-name="'user-assets-drawer user-assets-' + phase" :closable="false" :mask-closable="false" :keyboard="false" :autofocus="false" :z-index="layerStyle.zIndex" :body-style="{ overflowY: 'auto', minHeight: 0 }" @after-open-change="afterOpenChange" @close="requestDialogClose">
    <template #title>
      <div class="user-assets-title">
        <span id="user-assets-title" ref="titleRef" tabindex="-1">{{ modeMeta.title }}</span>
        <Space :size="4">
          <Tooltip title="刷新资产">
            <Button type="text" aria-label="刷新资产" :loading="refreshing" @click="refresh"><template #icon><ReloadOutlined /></template></Button>
          </Tooltip>
          <Button type="text" aria-label="关闭" @click="requestDialogClose"><CloseOutlined /></Button>
        </Space>
      </div>
    </template>
    <div v-if="snapshot" class="user-assets" :aria-busy="refreshing" data-testid="user-assets-drawer">
      <Space wrap :size="8" class="user-assets__meta">
        <Typography.Text>{{ user?.username }}</Typography.Text>
        <Typography.Text type="secondary">UID {{ user?.id }}</Typography.Text>
        <Tag :color="modeMeta.key === 'demo' ? 'orange' : 'green'">{{ modeMeta.accountLabel }}</Tag>
        <Typography.Text type="secondary">更新于 {{ refreshedText }}</Typography.Text>
      </Space>

      <Card size="small" title="币币账户资产">
        <template #extra>
          <Space :size="16">
            <Input v-model:value="coinQuery" allow-clear placeholder="搜索币种" aria-label="搜索币种" size="small" class="user-assets__coin-search" />
            <Typography.Text type="secondary">合计 {{ formatUsdt(snapshot.platform.totalUsdt) }} USDT</Typography.Text>
          </Space>
        </template>
        <Table :columns="platformColumns" :data-source="platformRows" row-key="coin" :pagination="false" size="small" :scroll="platformRows.length > 6 ? { y: 240 } : undefined" :locale="{ emptyText: '没有匹配的币种' }" />
      </Card>

      <Card size="small" title="理财资产">
        <Space direction="vertical" :size="16" class="user-assets__block">
          <Row :gutter="16">
            <Col :span="8"><Statistic title="总投资金额" :value="formatUsdt(snapshot.earn.totalInvestedUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="总收益金额" :value="formatUsdt(snapshot.earn.totalYieldUsdt)" suffix="USDT" :value-style="{ color: token.colorSuccess }" /></Col>
            <Col :span="8"><Statistic title="进行中" :value="snapshot.earn.activeCount" suffix="笔" /></Col>
          </Row>
          <Descriptions title="账户余额" size="small" :column="1" bordered :label-style="{ width: '120px' }">
            <Descriptions.Item v-for="row in snapshot.earn.account" :key="row.coin" :label="row.coin">{{ formatAmount(row.amount, row.precision) }}</Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>

      <Card size="small" title="合约资产">
        <Space direction="vertical" :size="16" class="user-assets__block">
          <Row :gutter="16">
            <Col :span="8"><Statistic title="持仓总额" :value="formatUsdt(snapshot.contract.positionValueUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="保证金合计" :value="formatUsdt(snapshot.contract.marginUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="仓位数" :value="snapshot.contract.positionCount" suffix="个" /></Col>
          </Row>
          <Descriptions title="账户余额" size="small" :column="1" bordered :label-style="{ width: '120px' }">
            <Descriptions.Item v-for="row in snapshot.contract.account" :key="row.coin" :label="row.coin">{{ formatAmount(row.amount, row.precision) }}</Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>

      <Card size="small" title="二元期权资产">
        <Space direction="vertical" :size="16" class="user-assets__block">
          <Row :gutter="16">
            <Col :span="8"><Statistic title="进行中下单金额" :value="formatUsdt(snapshot.options.openAmountUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="进行中订单" :value="snapshot.options.openCount" suffix="笔" /></Col>
          </Row>
          <Descriptions title="账户余额" size="small" :column="1" bordered :label-style="{ width: '120px' }">
            <Descriptions.Item v-for="row in snapshot.options.account" :key="row.coin" :label="row.coin">{{ formatAmount(row.amount, row.precision) }}</Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>
    </div>
  </Drawer>
</template>

<style>
.user-assets-drawer .ant-drawer-content-wrapper{max-width:100vw}
.user-assets-drawer .ant-drawer-content{overflow:hidden}
.user-assets-title{display:flex;align-items:center;justify-content:space-between;gap:16px}
.user-assets-drawer .ant-drawer-content-wrapper,.user-assets-drawer .ant-drawer-mask{transition-duration:200ms!important;transition-timing-function:ease-out!important}
.user-assets-closing .ant-drawer-content-wrapper,.user-assets-closing .ant-drawer-mask{transition-duration:150ms!important;transition-timing-function:ease-in!important}
@media(prefers-reduced-motion:reduce){.user-assets-drawer .ant-drawer-content-wrapper,.user-assets-drawer .ant-drawer-mask{transition-duration:50ms!important}}
</style>
<style scoped>
/* Layout only; visual tokens come from Ant Design. */
.user-assets { display: grid; gap: 16px; min-width: 0; }
.user-assets__block { width: 100%; }
.user-assets__coin-search { width: 180px; }
.user-assets :deep(.ant-table-cell), .user-assets :deep(.ant-statistic-content) { overflow-wrap: anywhere; }
</style>
