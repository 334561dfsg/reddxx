<script setup>
// 用户进度设置 of one AI 金融 product, opened from the product list (user decision, 2026-11-30): add UIDs and set the
// funding progress each of them sees (0–100%, 100 = shown full, cannot subscribe). Edits stay in this drawer until
// 保存, which runs one versioned, logged command. Same drawer conventions as QuantFundRecordsDrawer: shared layer
// lifecycle, no backdrop/Escape close, fixed header close button, body-only scrolling; problems are reported by toast.
import {computed, nextTick, ref, watch} from 'vue'
import {message, Button, Descriptions, DescriptionsItem, Drawer, Input, InputNumber, Table, TypographyText} from 'ant-design-vue'
import {CloseOutlined, PlusOutlined} from '@ant-design/icons-vue'
import {useDialogLifecycle} from '../../../admin/composables/useDialogLifecycle.js'
import {quantFundCommand, errorText} from '../../../shared/quantFund/client.js'
import {normalizeRestrictions, realProgress} from '../../../shared/quantFund/domain.js'

const props = defineProps({open: Boolean, product: Object, state: Object, busy: Boolean, returnFocus: Object})
const emit = defineEmits(['close', 'closed'])
const titleRef = ref(null)
const dialogRef = computed(() => titleRef.value?.closest('.ant-drawer-content'))
const {phase, layerStyle, requestDialogClose, onAfterEnter, onAfterLeave} = useDialogLifecycle({
  open: computed(() => props.open), dialogRef, initialFocusRef: titleRef,
  returnFocusRef: computed(() => props.returnFocus), requestClose: () => { if (!props.busy) emit('close') },
})
function markDialog() { const el = dialogRef.value; if (!el) return; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'qf-restrictions-title') }
async function afterOpenChange(open) { if (open) { markDialog(); await onAfterEnter() } else if (await onAfterLeave()) emit('closed') }

let seq = 0
const rows = ref([]), version = ref(null)
// Each opening starts from the stored list and the version it was read at (a concurrent change is reported as stale).
watch(() => props.open && props.product?.productId, id => {
  if (!id) return
  rows.value = (props.product.restrictions || []).map(r => ({key: ++seq, userId: r.userId, progress: r.progress}))
  version.value = props.product.version
}, {immediate: true})

const real = computed(() => (props.product && props.state ? realProgress(props.state, props.product) : 0))
const userName = uid => props.state?.profiles?.[String(uid).trim()]?.name
const columns = [
  {key: 'userId', title: '用户 UID', width: 200},
  {key: 'name', title: '用户', width: 150},
  {key: 'progress', title: '该用户看到的进度', width: 170},
  {key: 'actions', title: '操作', width: 70},
]

async function add() {
  const key = ++seq
  rows.value.push({key, userId: '', progress: 100})
  await nextTick()
  document.getElementById(`qf-restriction-uid-${key}`)?.focus()
}
function remove(row) {
  const index = rows.value.indexOf(row)
  rows.value.splice(index, 1)
  nextTick(() => document.getElementById(rows.value[index] ? `qf-restriction-uid-${rows.value[index].key}` : 'qf-restriction-add')?.focus())
}
/** First problem in the drafted list, or ''. */
function problem() {
  const seen = new Set()
  for (const [i, r] of rows.value.entries()) {
    const uid = String(r.userId ?? '').trim()
    if (!uid) return [`第 ${i + 1} 行请输入用户 UID`, r.key, 'uid']
    if (seen.has(uid)) return [`UID ${uid} 重复，请删除重复的行`, r.key, 'uid']
    seen.add(uid)
    if (r.progress === null || r.progress === undefined || r.progress === '' || !(Number(r.progress) >= 0 && Number(r.progress) <= 100)) return [`UID ${uid} 的进度须在 0–100% 之间`, r.key, 'progress']
  }
  return null
}
async function save() {
  if (props.busy) return
  const issue = problem()
  if (issue) {
    message.error(issue[0])
    document.getElementById(`qf-restriction-${issue[2]}-${issue[1]}`)?.focus()
    return
  }
  try {
    await quantFundCommand('saveRestrictions', {productId: props.product.productId, restrictions: normalizeRestrictions(rows.value), expectedVersion: version.value})
    message.success('用户进度已保存')
    emit('close')
  } catch (e) { message.error(errorText(e)) }
}
</script>

<template>
 <Drawer :open="open" placement="right" width="720" :root-class-name="'qf-restrictions-drawer qf-restrictions-' + phase" :closable="false" :mask-closable="false" :keyboard="false" :autofocus="false" :z-index="layerStyle.zIndex" :body-style="{overflowY: 'auto', minHeight: 0}" @after-open-change="afterOpenChange" @close="requestDialogClose">
  <template #title><div class="qf-restrictions-title"><span id="qf-restrictions-title" ref="titleRef" tabindex="-1">用户进度设置</span><Button type="text" aria-label="关闭" :disabled="busy" @click="requestDialogClose"><CloseOutlined/></Button></div></template>
  <template v-if="product">
   <Descriptions size="small" :column="2">
    <DescriptionsItem label="产品">{{ product.name }}</DescriptionsItem>
    <DescriptionsItem label="实际募集进度">{{ real }}%</DescriptionsItem>
   </Descriptions>
   <TypographyText type="secondary" class="qf-restrictions-rule">这些用户看到所设进度（低于实际进度时按实际进度显示），只能申购该进度以上的剩余额度；设为 100% 即显示已满、不能申购。</TypographyText>
   <div class="qf-restrictions-toolbar"><TypographyText type="secondary">共 {{ rows.length }} 人</TypographyText><Button id="qf-restriction-add" :disabled="busy" @click="add"><template #icon><PlusOutlined/></template>添加用户</Button></div>
   <Table size="middle" :columns="columns" :data-source="rows" row-key="key" :pagination="false" :locale="{emptyText: '暂无指定进度的用户'}">
    <template #bodyCell="{column, record, index}">
     <Input v-if="column.key === 'userId'" :id="`qf-restriction-uid-${record.key}`" v-model:value="record.userId" :maxlength="40" placeholder="输入用户 UID" :aria-label="`第 ${index + 1} 行用户 UID`" :disabled="busy"/>
     <template v-else-if="column.key === 'name'"><span v-if="userName(record.userId)">{{ userName(record.userId) }}</span><TypographyText v-else type="secondary">—</TypographyText></template>
     <InputNumber v-else-if="column.key === 'progress'" :id="`qf-restriction-progress-${record.key}`" v-model:value="record.progress" :min="0" :max="100" :precision="1" :step="1" addon-after="%" :aria-label="`第 ${index + 1} 行进度`" :disabled="busy"/>
     <Button v-else-if="column.key === 'actions'" type="link" danger :disabled="busy" :aria-label="`删除第 ${index + 1} 行`" @click="remove(record)">删除</Button>
    </template>
   </Table>
  </template>
  <template #footer><div class="qf-restrictions-footer"><Button :disabled="busy" @click="requestDialogClose">取消</Button><Button type="primary" :loading="busy" @click="save">保存</Button></div></template>
 </Drawer>
</template>

<style>
.qf-restrictions-drawer .ant-drawer-content-wrapper{max-width:100vw}
.qf-restrictions-drawer .ant-drawer-content{overflow:hidden}
.qf-restrictions-title{display:flex;align-items:center;justify-content:space-between;gap:16px}
.qf-restrictions-footer{display:flex;justify-content:flex-end;gap:8px}
.qf-restrictions-drawer .ant-drawer-content-wrapper,.qf-restrictions-drawer .ant-drawer-mask{transition-duration:200ms!important;transition-timing-function:ease-out!important}
.qf-restrictions-closing .ant-drawer-content-wrapper,.qf-restrictions-closing .ant-drawer-mask{transition-duration:150ms!important;transition-timing-function:ease-in!important}
@media(prefers-reduced-motion:reduce){.qf-restrictions-drawer .ant-drawer-content-wrapper,.qf-restrictions-drawer .ant-drawer-mask{transition-duration:50ms!important}}
.qf-restrictions-rule{display:block;margin:12px 0 16px}
.qf-restrictions-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.qf-restrictions-drawer .ant-input-number-group-wrapper{width:140px}
</style>
