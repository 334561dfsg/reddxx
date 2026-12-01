<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Button, Card, Col, Descriptions, Empty, Row, Space, Statistic, Table, Tag, Tooltip, Typography, message, theme } from 'ant-design-vue'
import { ReloadOutlined } from '@ant-design/icons-vue'
import EarnAdminModal from '../../../pages/admin/earn/EarnAdminModal.vue'
import { earnAdmin } from '../../state/earn.js'
import { statusMeta } from '../../domain/earn.js'
import { USER_ASSET_MODES, createUserAssetSnapshot } from '../../mock/userAssetSnapshot.js'
import { mockLatency } from '../../../shared/mockLatency.js'

// Read-only view of one user's real or simulated assets (page-memory mock).
const props = defineProps({
  open: Boolean,
  user: { type: Object, default: null },
  mode: { type: String, default: 'real' }
})
const emit = defineEmits(['close', 'closed'])
const { token } = theme.useToken()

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
  if (open) { tick.value = 0; snapshot.value = build() }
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

const platformColumns = [
  { title: '币种', dataIndex: 'coin', key: 'coin', width: 120 },
  { title: '余额', dataIndex: 'amount', key: 'amount', align: 'right', customRender: ({ record }) => formatAmount(record.amount, record.precision) },
  { title: 'USDT 估值', dataIndex: 'valueUsdt', key: 'valueUsdt', align: 'right', width: 180, customRender: ({ text }) => formatUsdt(text) }
]
const earnColumns = [
  { title: '产品', dataIndex: 'productName', key: 'productName', ellipsis: true },
  { title: '状态', key: 'status', width: 100 },
  { title: '本金', key: 'principal', align: 'right', width: 160 },
  { title: '收益', key: 'accrued', align: 'right', width: 160 }
]
const contractColumns = [
  { title: '合约', dataIndex: 'symbol', key: 'symbol', width: 120 },
  { title: '方向', key: 'side', width: 90 },
  { title: '杠杆', dataIndex: 'leverage', key: 'leverage', align: 'right', width: 80, customRender: ({ text }) => `${text}x` },
  { title: '持仓价值', dataIndex: 'positionValue', key: 'positionValue', align: 'right', customRender: ({ text }) => formatUsdt(text) },
  { title: '保证金', dataIndex: 'margin', key: 'margin', align: 'right', customRender: ({ text }) => formatUsdt(text) },
  { title: '未实现盈亏', key: 'pnl', align: 'right' }
]
const pnlColor = value => value > 0 ? token.value.colorSuccess : value < 0 ? token.value.colorError : undefined
</script>

<template>
  <EarnAdminModal :open="open && Boolean(user)" :title="modeMeta.title" :width="880" @close="emit('close')" @closed="emit('closed')">
    <template #extra>
      <Tooltip title="刷新资产">
        <Button type="text" aria-label="刷新资产" :loading="refreshing" @click="refresh"><template #icon><ReloadOutlined /></template></Button>
      </Tooltip>
    </template>
    <div v-if="snapshot" class="user-assets" :aria-busy="refreshing" data-testid="user-assets-dialog">
      <Space wrap :size="8" class="user-assets__meta">
        <Typography.Text>{{ user?.username }}</Typography.Text>
        <Typography.Text type="secondary">UID {{ user?.id }}</Typography.Text>
        <Tag :color="modeMeta.key === 'demo' ? 'orange' : 'green'">{{ modeMeta.accountLabel }}</Tag>
        <Tag>模拟数据</Tag>
        <Typography.Text type="secondary">更新于 {{ refreshedText }} · 金额按模拟价格折合 USDT</Typography.Text>
      </Space>

      <Card size="small" title="平台资产">
        <template #extra><Typography.Text type="secondary">合计 {{ formatUsdt(snapshot.platform.totalUsdt) }} USDT</Typography.Text></template>
        <Table :columns="platformColumns" :data-source="snapshot.platform.rows" row-key="coin" :pagination="false" size="small" />
      </Card>

      <Card size="small" title="理财资产">
        <template #extra><Tag>质押理财</Tag></template>
        <Space direction="vertical" :size="16" class="user-assets__block">
          <Row :gutter="16">
            <Col :span="8"><Statistic title="总投资金额" :value="formatUsdt(snapshot.earn.totalInvestedUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="总收益金额" :value="formatUsdt(snapshot.earn.totalYieldUsdt)" suffix="USDT" :value-style="{ color: token.colorSuccess }" /></Col>
            <Col :span="8"><Statistic title="进行中" :value="snapshot.earn.activeCount" suffix="笔" /></Col>
          </Row>
          <Table :columns="earnColumns" :data-source="snapshot.earn.positions" row-key="id" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'"><Tag :color="statusMeta[record.status]?.[1]">{{ statusMeta[record.status]?.[0] ?? record.status }}</Tag></template>
              <template v-else-if="column.key === 'principal'">{{ formatAmount(record.principal) }} {{ record.symbol }}</template>
              <template v-else-if="column.key === 'accrued'"><span :style="{ color: token.colorSuccess }">{{ formatAmount(record.accrued) }} {{ record.symbol }}</span></template>
            </template>
            <template #emptyText><Empty :image="Empty.PRESENTED_IMAGE_SIMPLE" description="暂无进行中的理财" /></template>
          </Table>
          <Descriptions title="账户余额" size="small" :column="2" bordered>
            <Descriptions.Item v-for="row in snapshot.earn.account" :key="row.coin" :label="row.coin">{{ formatAmount(row.amount, row.precision) }}</Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>

      <Card size="small" title="合约资产">
        <template #extra><Tag>U 本位合约</Tag></template>
        <Space direction="vertical" :size="16" class="user-assets__block">
          <Row :gutter="16">
            <Col :span="8"><Statistic title="持仓总额" :value="formatUsdt(snapshot.contract.positionValueUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="保证金合计" :value="formatUsdt(snapshot.contract.marginUsdt)" suffix="USDT" /></Col>
            <Col :span="8"><Statistic title="仓位数" :value="snapshot.contract.positionCount" suffix="个" /></Col>
          </Row>
          <Table :columns="contractColumns" :data-source="snapshot.contract.positions" row-key="id" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'side'"><Tag :color="record.side === 'long' ? 'green' : 'red'">{{ record.side === 'long' ? '做多' : '做空' }}</Tag></template>
              <template v-else-if="column.key === 'pnl'"><span :style="{ color: pnlColor(record.unrealizedPnl) }">{{ record.unrealizedPnl > 0 ? '+' : '' }}{{ formatUsdt(record.unrealizedPnl) }}</span></template>
            </template>
            <template #emptyText><Empty :image="Empty.PRESENTED_IMAGE_SIMPLE" description="暂无合约持仓" /></template>
          </Table>
          <Descriptions title="账户余额" size="small" :column="2" bordered>
            <Descriptions.Item v-for="row in snapshot.contract.account" :key="row.coin" :label="row.coin">{{ formatAmount(row.amount, row.precision) }}</Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>
    </div>
  </EarnAdminModal>
</template>

<style scoped>
/* Layout only; visual tokens come from Ant Design. */
.user-assets { display: grid; gap: 16px; min-width: 0; }
.user-assets__block { width: 100%; }
.user-assets :deep(.ant-table-cell), .user-assets :deep(.ant-statistic-content) { overflow-wrap: anywhere; }
</style>
