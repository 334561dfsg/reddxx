<script setup>
// Daily interest records of one Quant Fund order, opened by 收益 in the 申购订单 list (the operation-log view was
// removed, user decision 2026-11-29).
// Same structure as StrategyRecordsDrawer: shared layer lifecycle, no backdrop/Escape close, header close button. Follows EarnHoldingRewardsDrawer: shared layer lifecycle, no
// backdrop/Escape close, fixed header close button, body-only scrolling.
import {computed, ref, watch} from 'vue'
import {Button, Descriptions, DescriptionsItem, Drawer, Table, TypographyText} from 'ant-design-vue'
import {CloseOutlined} from '@ant-design/icons-vue'
import {useDialogLifecycle} from '../../../admin/composables/useDialogLifecycle.js'
import {amount} from '../strategy/strategyFormat.js'

const props = defineProps({open: Boolean, order: Object, daily: {type: Array, default: () => []}, returnFocus: Object})
const emit = defineEmits(['close', 'closed'])
const titleRef = ref(null)
const dialogRef = computed(() => titleRef.value?.closest('.ant-drawer-content'))
const {phase, layerStyle, requestDialogClose, onAfterEnter, onAfterLeave} = useDialogLifecycle({
  open: computed(() => props.open), dialogRef, initialFocusRef: titleRef,
  returnFocusRef: computed(() => props.returnFocus), requestClose: () => emit('close'),
})
// Ant Drawer renders no dialog role on its panel; expose modal semantics named by the visible title.
function markDialog() { const el = dialogRef.value; if (!el) return; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'qf-records-title') }
async function afterOpenChange(open) { if (open) { markDialog(); await onAfterEnter() } else if (await onAfterLeave()) emit('closed') }
const page = ref(1)
watch(() => props.order?.orderId, () => { page.value = 1 })
const dailyColumns = [{key: 'date', title: '日期', width: 140}, {key: 'rate', title: '日收益率', width: 120, align: 'right'}, {key: 'amount', title: '当日收益（USDT）', align: 'right'}]
</script>

<template>
 <Drawer :open="open" placement="right" width="720" :root-class-name="'qf-records-drawer qf-records-' + phase" :closable="false" :mask-closable="false" :keyboard="false" :autofocus="false" :z-index="layerStyle.zIndex" :body-style="{overflowY: 'auto', minHeight: 0}" @after-open-change="afterOpenChange" @close="requestDialogClose">
  <template #title><div class="qf-records-title"><span id="qf-records-title" ref="titleRef" tabindex="-1">收益记录</span><Button type="text" aria-label="关闭" @click="requestDialogClose"><CloseOutlined/></Button></div></template>
  <template v-if="order">
   <Descriptions size="small" :column="2">
    <DescriptionsItem label="订单号">{{ order.orderId }}</DescriptionsItem>
    <DescriptionsItem label="产品">{{ order.productSnapshot.name }}</DescriptionsItem>
    <DescriptionsItem label="用户">{{ order.userName }}（{{ order.userId }}）</DescriptionsItem>
    <DescriptionsItem label="本金">{{ amount(order.principal) }} USDT</DescriptionsItem>
    <DescriptionsItem label="累计收益"><TypographyText type="success">{{ amount(order.accruedInterest) }} USDT</TypographyText></DescriptionsItem>
    <DescriptionsItem label="计息天数">{{ order.accrualCount }} 天</DescriptionsItem>
   </Descriptions>
   <TypographyText type="secondary" class="qf-records-count">共 {{ daily.length }} 条</TypographyText>
     <Table size="middle" :columns="dailyColumns" :data-source="daily" row-key="id" :pagination="{current: page, pageSize: 10, total: daily.length, showSizeChanger: false, onChange: v => page = v, hideOnSinglePage: true}" :locale="{emptyText: '暂无收益记录'}">
      <template #bodyCell="{column, record}">
       <template v-if="column.key === 'rate'">{{ record.rate }}%</template>
       <TypographyText v-else-if="column.key === 'amount'" type="success">+{{ amount(record.amount) }}</TypographyText>
       <template v-else>{{ record[column.key] }}</template>
      </template>
     </Table>
  </template>
  <template #footer><div class="qf-records-footer"><Button @click="requestDialogClose">关闭</Button></div></template>
 </Drawer>
</template>

<style>
.qf-records-drawer .ant-drawer-content-wrapper{max-width:100vw}
.qf-records-drawer .ant-drawer-content{overflow:hidden}
.qf-records-title{display:flex;align-items:center;justify-content:space-between;gap:16px}
.qf-records-footer{display:flex;justify-content:flex-end}
.qf-records-count{display:block;margin:16px 0 8px}
.qf-records-drawer .ant-table-cell,.qf-records-drawer .ant-descriptions-item-content{overflow-wrap:anywhere}
.qf-records-drawer .ant-drawer-content-wrapper,.qf-records-drawer .ant-drawer-mask{transition-duration:200ms!important;transition-timing-function:ease-out!important}
.qf-records-closing .ant-drawer-content-wrapper,.qf-records-closing .ant-drawer-mask{transition-duration:150ms!important;transition-timing-function:ease-in!important}
@media(prefers-reduced-motion:reduce){.qf-records-drawer .ant-drawer-content-wrapper,.qf-records-drawer .ant-drawer-mask{transition-duration:50ms!important}}
</style>
