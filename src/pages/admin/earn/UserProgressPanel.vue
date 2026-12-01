<script setup>
// 用户专属进度 for one UID (user decision, 2026-12-01): shared by 理财 and AI 金融, opened only from the user list
// (the menu pages were removed). One row per product with its original and this user's exclusive progress (0–100%);
// the user sees the higher of the two and may subscribe only the quota above it (100% = shown full). Each row sets or
// clears the entry; the parent supplies the products and the save/remove commands (versioned and logged by its domain).
import {computed, nextTick, reactive, ref, watch} from 'vue'
import {message, Button, Divider, Form, FormItem, Input, InputNumber, Space, TypographyText} from 'ant-design-vue'
import EarnSearchForm from './EarnSearchForm.vue'
import EarnAdminTable from './EarnAdminTable.vue'
import EarnAdminModal from './EarnAdminModal.vue'

const props = defineProps({
  /** [{id, name, sub, symbol, quota, realPercent, realRemaining, version, entries: [{userId, progress, updatedAt}]}] */
  products: {type: Array, required: true},
  userId: {type: String, required: true},
  save: {type: Function, required: true},
  remove: {type: Function, required: true},
  formatAmount: {type: Function, default: value => Number(value || 0).toLocaleString('en-US', {maximumFractionDigits: 8})},
  formatTime: {type: Function, default: value => (value ? new Date(value).toLocaleString('zh-CN', {hour12: false}) : '—')},
  idPrefix: {type: String, default: 'user-progress'},
  /** Title noun: 「UID x - 设置<productNoun>进度」. */
  productNoun: {type: String, default: '产品'},
})

const round1 = value => Math.round(Number(value) * 100) / 100
const shown = (product, progress) => Math.max(round1(product.realPercent), round1(progress))
const remainingFor = (product, progress) => Math.max(0, Math.min(product.realRemaining, product.quota * (100 - progress) / 100))

const emptyFilters = () => ({productId: 'all', state: 'all'})
const filters = reactive(emptyFilters())
const page = ref(1)
watch(() => props.userId, () => { Object.assign(filters, emptyFilters()); page.value = 1 })
const filterFields = computed(() => [
  {key: 'productId', label: '产品', options: [{value: 'all', label: '全部产品'}, ...props.products.map(p => ({value: p.id, label: `${p.name}（${p.id}）`}))], searchable: true},
  {key: 'state', label: '专属进度', options: [{value: 'all', label: '全部'}, {value: 'set', label: '已设置'}, {value: 'unset', label: '未设置'}]},
])
function applyFilters(values) { Object.assign(filters, values); page.value = 1 }
function resetFilters() { Object.assign(filters, emptyFilters()); page.value = 1 }

const rows = computed(() => props.products.map(product => {
  const entry = (product.entries || []).find(item => item.userId === props.userId) || null
  return {key: product.id, product, productId: product.id, entry, progress: entry ? entry.progress : null, updatedAt: entry?.updatedAt}
}).filter(row => (filters.productId === 'all' || row.productId === filters.productId)
  && (filters.state === 'all' || (filters.state === 'set') === Boolean(row.entry))))

const columns = [
  {key: 'productId', title: '产品ID', width: 180, fixed: 'left'},
  {key: 'product', title: '产品标题', minWidth: 220},
  {key: 'real', title: '原始进度(%)', width: 120, align: 'right'},
  {key: 'progress', title: '专属进度(%)', width: 120, align: 'right'},
  {key: 'shown', title: '用户看到的进度', width: 140, align: 'right'},
  {key: 'remaining', title: '用户可申购额度', width: 190, align: 'right'},
  {key: 'updatedAt', title: '更新时间', width: 180},
  {key: 'actions', title: '操作', width: 150, fixed: 'right'},
]

// 设置进度 dialog; 取消 and the close icon close it directly, without an unsaved-changes prompt (user decision,
// 2026-12-01). The product version is read when it opens, so a concurrent change is reported as stale.
const editor = reactive({open: false, isNew: true, productId: undefined, progress: null, version: null})
const busy = ref(false)
const editorProduct = computed(() => props.products.find(p => p.id === editor.productId) || null)
function openEditor(row) {
  Object.assign(editor, {open: true, isNew: !row.entry, productId: row.productId, progress: row.progress, version: row.product.version})
}
const originalPercent = computed(() => (editorProduct.value ? String(Number(Number(editorProduct.value.realPercent).toFixed(2))) : ''))
const editorTitle = computed(() => `UID ${props.userId} - 设置${props.productNoun}进度`)
const focusField = name => nextTick(() => document.getElementById(`${props.idPrefix}-${name}`)?.focus())
async function submit() {
  if (busy.value) return
  const progress = Number(editor.progress)
  if (editor.progress === null || editor.progress === '' || !(progress >= 0 && progress <= 100)) { message.error('专属进度须在 0–100% 之间'); focusField('progress'); return }
  busy.value = true
  try {
    await props.save({productId: editor.productId, userId: props.userId, progress: Math.round(progress * 100) / 100, isNew: editor.isNew, expectedVersion: editor.version})
    editor.open = false
    message.success('专属进度已保存')
  } catch (error) { message.error(error?.message || '保存失败') } finally { busy.value = false }
}

const removal = reactive({open: false, row: null, version: null})
function openRemoval(row) { Object.assign(removal, {open: true, row, version: row.product.version}) }
async function confirmRemoval() {
  if (busy.value || !removal.row) return
  busy.value = true
  try {
    await props.remove({productId: removal.row.productId, userId: props.userId, expectedVersion: removal.version})
    removal.open = false
    message.success('专属进度已清除')
  } catch (error) { message.error(error?.message || '清除失败') } finally { busy.value = false }
}
</script>

<template>
 <EarnSearchForm :name="`${idPrefix}-filters`" :model="filters" :fields="filterFields" @search="applyFilters" @reset="resetFilters"/>
 <EarnAdminTable :title="`UID ${userId} · ${productNoun}专属进度`" v-model:page="page" :rows="rows" :columns="columns" row-key="key" desktop-only>
  <template #cell="{column, record}">
   <TypographyText v-if="column.key === 'productId'" copyable>{{ record.productId }}</TypographyText>
   <template v-else-if="column.key === 'product'"><TypographyText>{{ record.product.name }}</TypographyText><br/><TypographyText type="secondary">{{ record.product.sub }}</TypographyText></template>
   <template v-else-if="column.key === 'progress'"><template v-if="record.progress !== null">{{ record.progress }}%</template><TypographyText v-else type="secondary">未设置</TypographyText></template>
   <template v-else-if="column.key === 'real'">{{ round1(record.product.realPercent) }}%</template>
   <template v-else-if="column.key === 'shown'">{{ shown(record.product, record.progress ?? 0) }}%</template>
   <template v-else-if="column.key === 'remaining'">{{ formatAmount(remainingFor(record.product, record.progress ?? 0)) }} {{ record.product.symbol }}</template>
   <template v-else-if="column.key === 'updatedAt'">{{ formatTime(record.updatedAt) }}</template>
   <Space v-else-if="column.key === 'actions'" :size="8" class="user-progress-actions"><Button type="link" @click="openEditor(record)">设置进度</Button><Button v-if="record.entry" type="link" danger @click="openRemoval(record)">清除</Button></Space>
  </template>
 </EarnAdminTable>

 <EarnAdminModal :width="560" :open="editor.open" :title="editorTitle" :busy="busy" confirm-text="确定" @close="editor.open = false" @confirm="submit">
  <div>
   <Divider orientation="left" orientation-margin="0" class="user-progress-section">用户专属进度设置</Divider>
   <Form layout="horizontal" :label-col="{flex: '112px'}" :wrapper-col="{flex: '1 1 0'}" label-align="right" :colon="false" :required-mark="false" @submit.prevent>
    <FormItem label="用户UID" :html-for="`${idPrefix}-uid`"><Input :id="`${idPrefix}-uid`" :value="userId" disabled/></FormItem>
    <FormItem label="产品ID" :html-for="`${idPrefix}-product`"><Input :id="`${idPrefix}-product`" :value="editor.productId" disabled/></FormItem>
    <FormItem label="产品标题" :html-for="`${idPrefix}-title`"><Input :id="`${idPrefix}-title`" :value="editorProduct?.name || ''" disabled/></FormItem>
    <FormItem label="原始进度(%)" :html-for="`${idPrefix}-original`"><Input :id="`${idPrefix}-original`" :value="originalPercent" disabled/></FormItem>
    <FormItem label="专属进度(%)" :html-for="`${idPrefix}-progress`">
     <InputNumber :id="`${idPrefix}-progress`" v-model:value="editor.progress" :min="0" :max="100" :precision="2" :step="1" placeholder="请输入 0-100 的进度值" :disabled="busy" class="user-progress-number"/>
    </FormItem>
   </Form>
  </div>
 </EarnAdminModal>

 <EarnAdminModal :width="480" :open="removal.open" title="清除专属进度" :busy="busy" confirm-text="确认清除" danger @close="removal.open = false" @confirm="confirmRemoval">
  <p v-if="removal.row">确认清除用户 <TypographyText strong>{{ userId }}</TypographyText> 在「{{ removal.row.product.name }}」的专属进度（{{ removal.row.progress }}%）？清除后该用户按实际募集进度显示和申购。</p>
 </EarnAdminModal>
</template>

<style scoped>
.user-progress-actions :deep(.ant-btn-link){padding-inline:0}
.user-progress-number{width:100%}
.user-progress-section{margin-top:0}
</style>
