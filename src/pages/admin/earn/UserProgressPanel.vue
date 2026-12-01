<script setup>
// 用户专属进度 (user decision, 2026-12-01): shared list for 理财管理 and AI 金融. Each entry sets, for one product
// and one user, the funding progress that user sees (0–100%); they see the higher of it and the real progress and
// may subscribe only the quota above it (100% = shown full). Entries are created, edited and deleted one at a time;
// the parent supplies the products and the save/remove commands (versioned and logged by each module's domain).
import {computed, nextTick, reactive, ref, watch} from 'vue'
import {useRoute} from 'vue-router'
import {message, Button, Divider, Form, FormItem, Input, InputNumber, Select, Space, TypographyText} from 'ant-design-vue'
import {PlusOutlined} from '@ant-design/icons-vue'
import EarnSearchForm from './EarnSearchForm.vue'
import EarnAdminTable from './EarnAdminTable.vue'
import EarnAdminModal from './EarnAdminModal.vue'

const props = defineProps({
  /** [{id, name, sub, symbol, quota, realPercent, realRemaining, version, entries: [{userId, progress, updatedAt}]}] */
  products: {type: Array, required: true},
  userName: {type: Function, default: () => ''},
  save: {type: Function, required: true},
  remove: {type: Function, required: true},
  formatAmount: {type: Function, default: value => Number(value || 0).toLocaleString('en-US', {maximumFractionDigits: 8})},
  formatTime: {type: Function, default: value => (value ? new Date(value).toLocaleString('zh-CN', {hour12: false}) : '—')},
  idPrefix: {type: String, default: 'user-progress'},
  /** Dialog title noun: 「UID x - 设置<productNoun>进度」. */
  productNoun: {type: String, default: '产品'},
  /** Per-UID mode (user decision, 2026-12-01, from the user list 更多): one row per product for this UID, with its
   * original and exclusive progress and a 设置进度 action; entries are created or edited from that row. */
  fixedUserId: {type: String, default: ''},
})

const route = useRoute()
const round1 = value => Math.round(Number(value) * 100) / 100
const shown = (product, progress) => Math.max(round1(product.realPercent), round1(progress))
const remainingFor = (product, progress) => Math.max(0, Math.min(product.realRemaining, product.quota * (100 - progress) / 100))

const fixed = computed(() => Boolean(props.fixedUserId))
const emptyFilters = () => (fixed.value ? {productId: 'all', state: 'all'} : {userId: '', productId: 'all'})
const filters = reactive({...emptyFilters(), productId: fixed.value ? 'all' : String(route.query.productId || 'all')})
const page = ref(1)
watch(() => route.query.productId, id => { if (!fixed.value) { filters.productId = String(id || 'all'); page.value = 1 } })
watch(() => props.fixedUserId, () => { Object.assign(filters, emptyFilters()); page.value = 1 })
const productOptions = computed(() => props.products.map(p => ({value: p.id, label: `${p.name}（${p.id}）`})))
const filterFields = computed(() => fixed.value ? [
  {key: 'productId', label: '产品', options: [{value: 'all', label: '全部产品'}, ...productOptions.value], searchable: true},
  {key: 'state', label: '专属进度', options: [{value: 'all', label: '全部'}, {value: 'set', label: '已设置'}, {value: 'unset', label: '未设置'}]},
] : [
  {key: 'userId', label: '用户 UID'},
  {key: 'productId', label: '产品', options: [{value: 'all', label: '全部产品'}, ...productOptions.value], searchable: true},
])
function applyFilters(values) { Object.assign(filters, values); page.value = 1 }
function resetFilters() { Object.assign(filters, emptyFilters()); page.value = 1 }

const entryOf = (product, uid) => (product.entries || []).find(entry => entry.userId === uid) || null
const userRows = computed(() => props.products.map(product => {
  const entry = entryOf(product, props.fixedUserId)
  return {key: product.id, product, productId: product.id, userId: props.fixedUserId, entry, progress: entry ? entry.progress : null, updatedAt: entry?.updatedAt}
}).filter(row => (filters.productId === 'all' || row.productId === filters.productId)
  && (filters.state === 'all' || (filters.state === 'set') === Boolean(row.entry))))

const entryRows = computed(() => props.products.flatMap(product => (product.entries || []).map(entry => ({
  key: `${product.id}|${entry.userId}`, product, productId: product.id, userId: entry.userId, progress: entry.progress, updatedAt: entry.updatedAt,
}))).filter(row => (filters.productId === 'all' || row.productId === filters.productId)
  && (!filters.userId.trim() || row.userId.toLowerCase().includes(filters.userId.trim().toLowerCase())))
  .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || a.key.localeCompare(b.key)))
const rows = computed(() => (fixed.value ? userRows.value : entryRows.value))
const tableTitle = computed(() => (fixed.value ? `UID ${props.fixedUserId} · ${props.productNoun}专属进度` : '用户专属进度'))

const userColumns = [
  {key: 'productId', title: '产品ID', width: 180, fixed: 'left'},
  {key: 'product', title: '产品标题', minWidth: 220},
  {key: 'real', title: '原始进度(%)', width: 120, align: 'right'},
  {key: 'progress', title: '专属进度(%)', width: 120, align: 'right'},
  {key: 'shown', title: '用户看到的进度', width: 140, align: 'right'},
  {key: 'remaining', title: '用户可申购额度', width: 190, align: 'right'},
  {key: 'updatedAt', title: '更新时间', width: 180},
  {key: 'actions', title: '操作', width: 150, fixed: 'right'},
]
const entryColumns = [
  {key: 'user', title: '用户', width: 200, fixed: 'left'},
  {key: 'product', title: '产品', minWidth: 240},
  {key: 'progress', title: '专属进度', width: 110, align: 'right'},
  {key: 'real', title: '实际募集进度', width: 130, align: 'right'},
  {key: 'shown', title: '用户看到的进度', width: 140, align: 'right'},
  {key: 'remaining', title: '用户可申购额度', width: 190, align: 'right'},
  {key: 'updatedAt', title: '更新时间', width: 180},
  {key: 'actions', title: '操作', width: 112, fixed: 'right'},
]
const columns = computed(() => (fixed.value ? userColumns : entryColumns))

// Add / edit dialog; 取消 and the close icon close it directly, without an unsaved-changes prompt (user decision, 2026-12-01). The version is read when the dialog opens (edit) or when the product is chosen (add), so a
// concurrent change to the product is reported as stale instead of being overwritten.
const editor = reactive({open: false, isNew: true, productId: undefined, userId: '', progress: null, version: null})
const busy = ref(false)
const editorProduct = computed(() => props.products.find(p => p.id === editor.productId) || null)
function openEditor(row) {
  // Per-UID row without an entry yet: a new entry for that product and UID, both fixed.
  if (row && fixed.value && !row.entry) {
    Object.assign(editor, {isNew: true, productId: row.productId, userId: props.fixedUserId, progress: null, version: row.product.version})
    editor.open = true
    return
  }
  Object.assign(editor, row
    ? {isNew: false, productId: row.productId, userId: row.userId, progress: row.progress, version: row.product.version}
    : {isNew: true, productId: filters.productId === 'all' ? undefined : filters.productId, userId: filters.userId.trim(), progress: null, version: null})
  editor.open = true
}
const productIdOptions = computed(() => props.products.map(p => ({value: p.id, label: `${p.id} · ${p.name}`})))
const originalPercent = computed(() => (editorProduct.value ? String(Number(Number(editorProduct.value.realPercent).toFixed(2))) : ''))
const lockedTarget = computed(() => !editor.isNew || fixed.value)
const editorTitle = computed(() => (editor.isNew && !fixed.value ? '新增专属进度' : `UID ${editor.userId} - 设置${props.productNoun}进度`))
const focusField = name => nextTick(() => document.getElementById(`${props.idPrefix}-${name}`)?.focus())
function problem() {
  const product = editorProduct.value
  const uid = String(editor.userId || '').trim()
  if (!uid) return ['请输入用户 UID', 'uid']
  if (!product) return ['请选择产品', 'product']
  const progress = Number(editor.progress)
  if (editor.progress === null || editor.progress === '' || !(progress >= 0 && progress <= 100)) return ['专属进度须在 0–100% 之间', 'progress']
  if (editor.isNew && (product.entries || []).some(e => e.userId === uid)) return ['该用户在此产品已有专属进度，请直接编辑', 'uid']
  return null
}
async function submit() {
  if (busy.value) return
  const issue = problem()
  if (issue) { message.error(issue[0]); focusField(issue[1]); return }
  busy.value = true
  try {
    await props.save({productId: editor.productId, userId: String(editor.userId).trim(), progress: Math.round(Number(editor.progress) * 100) / 100, isNew: editor.isNew,
      expectedVersion: editor.isNew && !fixed.value ? editorProduct.value.version : editor.version})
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
    await props.remove({productId: removal.row.productId, userId: removal.row.userId, expectedVersion: removal.version})
    removal.open = false
    message.success('专属进度已删除')
  } catch (error) { message.error(error?.message || '删除失败') } finally { busy.value = false }
}
</script>

<template>
 <EarnSearchForm :name="`${idPrefix}-filters`" :model="filters" :fields="filterFields" @search="applyFilters" @reset="resetFilters"/>
 <EarnAdminTable :title="tableTitle" v-model:page="page" :rows="rows" :columns="columns" row-key="key" desktop-only>
  <template v-if="!fixed" #toolbar><Button type="primary" @click="openEditor(null)"><template #icon><PlusOutlined/></template>新增专属进度</Button></template>
  <template #cell="{column, record}">
   <template v-if="column.key === 'user'"><TypographyText strong>{{ record.userId }}</TypographyText><template v-if="userName(record.userId)"><br/><TypographyText type="secondary">{{ userName(record.userId) }}</TypographyText></template></template>
   <TypographyText v-else-if="column.key === 'productId'" copyable>{{ record.productId }}</TypographyText>
   <template v-else-if="column.key === 'product'"><TypographyText>{{ record.product.name }}</TypographyText><br/><TypographyText type="secondary">{{ record.product.sub }}</TypographyText></template>
   <template v-else-if="column.key === 'progress'"><template v-if="record.progress !== null">{{ record.progress }}%</template><TypographyText v-else type="secondary">未设置</TypographyText></template>
   <template v-else-if="column.key === 'real'">{{ round1(record.product.realPercent) }}%</template>
   <template v-else-if="column.key === 'shown'">{{ shown(record.product, record.progress ?? 0) }}%</template>
   <template v-else-if="column.key === 'remaining'">{{ formatAmount(remainingFor(record.product, record.progress ?? 0)) }} {{ record.product.symbol }}</template>
   <template v-else-if="column.key === 'updatedAt'">{{ formatTime(record.updatedAt) }}</template>
   <Space v-else-if="column.key === 'actions' && fixed" :size="8" class="user-progress-actions"><Button type="link" @click="openEditor(record)">设置进度</Button><Button v-if="record.entry" type="link" danger @click="openRemoval(record)">清除</Button></Space>
   <Space v-else-if="column.key === 'actions'" :size="8" class="user-progress-actions"><Button type="link" @click="openEditor(record)">编辑</Button><Button type="link" danger @click="openRemoval(record)">删除</Button></Space>
  </template>
 </EarnAdminTable>

 <EarnAdminModal :width="560" :open="editor.open" :title="editorTitle" :busy="busy" confirm-text="确定" @close="editor.open = false" @confirm="submit">
  <div>
   <Divider orientation="left" orientation-margin="0" class="user-progress-section">用户专属进度设置</Divider>
   <Form layout="horizontal" :label-col="{flex: '112px'}" :wrapper-col="{flex: '1 1 0'}" label-align="right" :colon="false" :required-mark="false" @submit.prevent>
    <FormItem label="用户UID" :html-for="`${idPrefix}-uid`">
     <Input :id="`${idPrefix}-uid`" v-model:value="editor.userId" :maxlength="40" placeholder="请输入用户 UID" :disabled="lockedTarget || busy"/>
    </FormItem>
    <FormItem label="产品ID" :html-for="`${idPrefix}-product`">
     <Select v-if="!lockedTarget" :id="`${idPrefix}-product`" v-model:value="editor.productId" :options="productIdOptions" placeholder="请选择产品" show-search option-filter-prop="label" option-label-prop="value" not-found-content="无匹配项" :disabled="busy"/>
     <Input v-else :id="`${idPrefix}-product`" :value="editor.productId" disabled/>
    </FormItem>
    <FormItem label="产品标题" :html-for="`${idPrefix}-title`"><Input :id="`${idPrefix}-title`" :value="editorProduct?.name || ''" placeholder="选择产品后显示" disabled/></FormItem>
    <FormItem label="原始进度(%)" :html-for="`${idPrefix}-original`"><Input :id="`${idPrefix}-original`" :value="originalPercent" placeholder="选择产品后显示" disabled/></FormItem>
    <FormItem label="专属进度(%)" :html-for="`${idPrefix}-progress`">
     <InputNumber :id="`${idPrefix}-progress`" v-model:value="editor.progress" :min="0" :max="100" :precision="2" :step="1" placeholder="请输入 0-100 的进度值" :disabled="busy" class="user-progress-number"/>
    </FormItem>
   </Form>
  </div>
 </EarnAdminModal>

 <EarnAdminModal :width="480" :open="removal.open" :title="fixed ? '清除专属进度' : '删除专属进度'" :busy="busy" :confirm-text="fixed ? '确认清除' : '确认删除'" danger @close="removal.open = false" @confirm="confirmRemoval">
  <p v-if="removal.row">确认{{ fixed ? '清除' : '删除' }}用户 <TypographyText strong>{{ removal.row.userId }}</TypographyText> 在「{{ removal.row.product.name }}」的专属进度（{{ removal.row.progress }}%）？{{ fixed ? '清除' : '删除' }}后该用户按实际募集进度显示和申购。</p>
 </EarnAdminModal>
</template>

<style scoped>
.user-progress-actions :deep(.ant-btn-link){padding-inline:0}
.user-progress-number{width:100%}
.user-progress-section{margin-top:0}
</style>
