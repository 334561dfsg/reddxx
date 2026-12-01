<script setup>
import { Dropdown, Menu, MenuItem, message, theme } from 'ant-design-vue'
import FeedbackToast from '../../../shared/feedback/FeedbackToast.vue'
import { ref, computed, nextTick, onMounted, onBeforeUnmount, reactive, watch } from 'vue'
import { BarChartOutlined, DownOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import UserStaffEditorDialog from '../../../admin/components/user/UserStaffEditorDialog.vue'
import UserStaffReportDrawer from '../../../admin/components/user/UserStaffReportDrawer.vue'
import { getUserStaffRepository } from '../../../admin/repositories/userStaffRepository.js'
import { getUsers, usersList } from '../../../admin/mock/user'
import { USER_STATUS, USER_ROLE, USER_KYC_STATUS } from '../../../admin/constants/user'
import UserDetailDrawer from '../../../admin/components/user/UserDetailDrawer.vue'
import UserAssetsDrawer from '../../../admin/components/user/UserAssetsDrawer.vue'
import UserControlModal from '../../../admin/components/user-control/UserControlModal.vue'
import UserOperations from '../../../admin/components/user/UserOperations.vue'
import UserOperationDrawer from '../../../admin/components/user/UserOperationDrawer.vue'
import UserControlLogDrawer from '../../../admin/components/user-control/UserControlLogDrawer.vue'
import UserOnchainWalletDrawer from '../../../admin/components/user/UserOnchainWalletDrawer.vue'
import UserRelationshipDrawer from '../../../admin/components/user/UserRelationshipDrawer.vue'
import UserProfileEditDialog from '../../../admin/components/user/UserProfileEditDialog.vue'
import UserParentResetDialog from '../../../admin/components/user/UserParentResetDialog.vue'
import UserAgentParentDialog from '../../../admin/components/user/UserAgentParentDialog.vue'
import UserAgentRoleDialog from '../../../admin/components/user/UserAgentRoleDialog.vue'
import AgentUpgradeDialog from '../../../admin/components/agent/AgentUpgradeDialog.vue'
import UserTeamReportDrawer from '../../../admin/components/user/UserTeamReportDrawer.vue'
import UserAgentSubordinateDrawer from '../../../admin/components/user/UserAgentSubordinateDrawer.vue'
import UserAgentReportDrawer from '../../../admin/components/user/UserAgentReportDrawer.vue'
import UserFundsMutationDialog from '../../../admin/components/user/UserFundsMutationDialog.vue'
import UserWithdrawFlowLimitDialog from '../../../admin/components/user/UserWithdrawFlowLimitDialog.vue'
import UserCreditReviewDrawer from '../../../admin/components/user/UserCreditReviewDrawer.vue'
import UserCreditReviewDecisionDialog from '../../../admin/components/user/UserCreditReviewDecisionDialog.vue'
import UserMembershipMutationDialog from '../../../admin/components/user/UserMembershipMutationDialog.vue'
import UserRechargeSummaryDrawer from '../../../admin/components/user/UserRechargeSummaryDrawer.vue'
import UserListSearchField from '../../../admin/components/user/UserListSearchField.vue'
import MfaVerificationModal from '../../../admin/components/MfaVerificationModal.vue'
import { mockLatency, withMockSubmit } from '../../../shared/mockLatency.js'
import {
  cancelUnifiedUserControl,
  setUnifiedUserControl,
  userControlState
} from '../../../admin/state/userControlState.js'
import {
  getUserControlListMeta,
  getUnifiedControlCancelItems
} from '../../../features/user-control/userControl.js'
import { createDialogCloseAction, useDialogContentSnapshot, useDialogLifecycle } from '../../../admin/composables/useDialogLifecycle.js'
import { useMfaActionFlow } from '../../../admin/composables/useMfaActionFlow.js'
import { resolveUserOperationReturnFocus } from '../../../admin/config/userOperations.js'
import {
  deductAvailableFunds,
  freezeAllAvailable,
  getFundsSnapshot,
  getWithdrawFlowLimit,
  removeWithdrawFlowLimit,
  setWithdrawFlowLimit,
  unfreezeAdminFunds
} from '../../../admin/repositories/userFundsRepository.js'
import { getUserOnchainWallet } from '../../../admin/repositories/userOnchainWalletRepository.js'
import { getUserAgentSubordinates } from '../../../admin/repositories/userAgentSubordinateRepository.js'
import { getUserAgentReport } from '../../../admin/repositories/userAgentReportRepository.js'
import {
  adjustUserCredit,
  decideUserCreditReview,
  getCreditMembershipSnapshot,
  getUserCreditReviews,
  getUserRechargeSummary,
  grantUserRebate,
  setUserVipLevel
} from '../../../admin/repositories/userCreditMembershipRepository.js'

const userColumnDefinitions = [
  {
    "title": "用户 / ID",
    "key": "col1",
    "width": 180
  },
  {
    "title": "资产",
    "key": "assets",
    "width": 120,
    "align": "center"
  },
  {
    "title": "邮箱",
    "key": "col2",
    "width": 150
  },
  {
    "title": "角色",
    "key": "col3",
    "width": 150
  },
  {
    "title": "是否为业务员",
    "key": "col4",
    "width": 150
  },
  {
    "title": "所属代理",
    "key": "col5",
    "width": 150
  },
  {
    "title": "VIP",
    "key": "col6",
    "width": 150
  },
  {
    "title": "信用分",
    "key": "col7",
    "width": 150
  },
  {
    "title": "账户余额",
    "key": "col8",
    "width": 150
  },
  {
    "title": "裂变上级",
    "key": "col9",
    "width": 150
  },
  {
    "title": "点控",
    "key": "col10",
    "width": 150
  },
  {
    "title": "操作",
    "key": "col11",
    "width": 352
  }
]
const { token: assetLinkToken } = theme.useToken()
const userAssetsOpen = ref(false)
const userAssetsUser = ref(null)
const userAssetsMode = ref('real')
const userAssetsTrigger = ref(null)
function openUserAssets(user, mode, trigger) {
  if (userAssetsOpen.value || userAssetsUser.value) return
  userAssetsUser.value = user
  userAssetsMode.value = mode
  userAssetsTrigger.value = trigger || null
  userAssetsOpen.value = true
}
const clearUserAssets = () => { userAssetsUser.value = null }
const actionColumnMedia = typeof window !== 'undefined' ? window.matchMedia?.('(min-width: 768px)') : null
const pinActions = ref(actionColumnMedia?.matches ?? true)
const updateActionPinning = event => { pinActions.value = event.matches }
onMounted(() => actionColumnMedia?.addEventListener('change', updateActionPinning))
onBeforeUnmount(() => actionColumnMedia?.removeEventListener('change', updateActionPinning))
const userColumns = computed(() => userColumnDefinitions.map(column => column.key === 'col11'
  ? { ...column, fixed: pinActions.value ? 'right' : undefined }
  : column))

const staffEditorOpen = ref(false)
const staffEditorMode = ref('create')
const staffTarget = ref(null)
const staffReturnFocus = ref(null)
const staffReportOpen = ref(false)
const staffReportUser = ref(null)
const staffReportReturnFocus = ref(null)
const staffMessage = ref('')
const staffToast = ref(null)
let staffToastTimer = null
function showUserCreatedToast(user) {
  clearTimeout(staffToastTimer)
  staffToast.value = {
    messageId: `user-created-${user.id}`, channel: 'toast', severity: 'success',
    sourceOwner: 'user-list.create', resultBinding: user.id,
    durationPolicy: 'auto-dismiss', dismissPolicy: 'preserve-created-user',
    announcementPolicy: 'polite-no-focus', dedupeKey: `user-created-${user.id}`,
    sensitiveBoundary: 'no-account-or-password', recoveryActions: [], message: '添加成功'
  }
  staffToastTimer = setTimeout(() => { staffToast.value = null }, 3000)
}
onBeforeUnmount(() => { clearTimeout(staffToastTimer); staffToast.value = null })
const staffError = ref('')
const staffRevision = ref(0)
const roleFilter = ref('')
const agentFilter = ref('')
const employeeFilter = ref('')
const staffEmployees = computed(() => {
  staffRevision.value
  try { return getUserStaffRepository().employees(agentFilter.value) } catch { return [] }
})
const staffAgents = computed(() => { staffRevision.value; try { return getUserStaffRepository().agents() } catch { return [] } })
const staffName = (id) => usersList.find(user => user.id === id)?.username || '—'
function openStaffEditor(mode, user, trigger) { if (staffEditorOpen.value) return; staffEditorMode.value = mode; staffTarget.value = user; staffReturnFocus.value = trigger; staffEditorOpen.value = true }
function openStaffReport(user, trigger) { if (staffReportOpen.value) return; staffReportUser.value = user; staffReportReturnFocus.value = trigger; staffReportOpen.value = true }
function staffSaved({ user, created }) {
  staffRevision.value++
  staffMessage.value = created ? '' : `已更新 ${user.username} 的上级业务员，历史业绩保持原归属。`
  if (created) showUserCreatedToast(user)
  if (created) { userIdKeyword.value = user.id; phoneKeyword.value = ''; emailKeyword.value = ''; walletAddressKeyword.value = ''; roleFilter.value = ''; agentFilter.value = ''; employeeFilter.value = '' }
  fetchUsers()
}
function initializeStaff() { try { getUserStaffRepository().seedDemo(); staffError.value = ''; staffRevision.value++; fetchUsers() } catch (error) { staffError.value = error.message; fetchUsers() } }
watch(agentFilter, () => { employeeFilter.value = '' })
watch([roleFilter, agentFilter, employeeFilter], () => { pagination.currentPage = 1; fetchUsers() })

// 搜索关键词
const userIdKeyword = ref('')
const phoneKeyword = ref('')
const emailKeyword = ref('')
const walletAddressKeyword = ref('')
const hasSearchFilters = computed(() =>
  [userIdKeyword, phoneKeyword, emailKeyword, walletAddressKeyword].some((item) => item.value.trim())
)

// 用户数据
const users = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

// 获取用户数据
let userQueryGeneration = 0
const fetchUsers = async () => {
  const generation = ++userQueryGeneration
  loading.value = true
  try {
    const { list, total } = await getUsers({
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      userIdKeyword: userIdKeyword.value,
      phoneKeyword: phoneKeyword.value,
      emailKeyword: emailKeyword.value,
      walletAddressKeyword: walletAddressKeyword.value,
      role: roleFilter.value,
      agentParentId: agentFilter.value,
      employeeId: employeeFilter.value
    })
    if (generation !== userQueryGeneration) return
    users.value = list
    pagination.total = total
  } catch (error) {
    console.error('获取用户列表失败:', error)
    // 在这里可以添加错误提示，例如使用一个通知组件
  } finally {
    if (generation === userQueryGeneration) loading.value = false
  }
}

// 监听搜索和分页变化
watch([userIdKeyword, phoneKeyword, emailKeyword, walletAddressKeyword, () => pagination.currentPage], () => {
  if (hasSearchFilters.value && pagination.currentPage !== 1) {
    pagination.currentPage = 1
  } else {
    fetchUsers()
  }
}, { deep: true })

// 组件加载时获取数据
onMounted(initializeStaff)

// 模态弹窗状态
const showDetailDrawer = ref(false)
const selectedUser = ref(null)
const detailInitialTab = ref('overview')
const detailReturnFocus = ref(null)
const controlUser = ref(null)
const controlModalOpen = ref(false)
const cancelControlOpen = ref(false)
const cancelControlSubmitting = ref(false)
const operationUser = ref(null)
const userOperations = ref(null)
const operationDrawerOpen = ref(false)
const operationDrawerUser = ref(null)
const deferredDrawerAction = ref(null)
const router = useRouter()
// 产品专属进度 page for one UID; from the row 理财专属进度 dropdown or the 更多 drawer (user decision, 2026-12-01).
const openProductProgress = (user, type) => router.push({ name: 'users-product-progress', params: { uid: userIdOf(user) }, query: { type } })
const operationActionReturnFocus = ref(null)
const controlLogOpen = ref(false)
const controlLogUser = ref(null)
const controlLogReturnFocus = ref(null)
const onchainWalletOpen = ref(false)
const onchainWalletUser = ref(null)
const onchainWalletData = ref(null)
const onchainWalletReturnFocus = ref(null)
const relationshipDrawerOpen = ref(false)
const relationshipDrawerUser = ref(null)
const relationshipDrawerMode = ref('direct')
const relationshipReturnFocus = ref(null)
const profileEditOpen = ref(false)
const profileEditUser = ref(null)
const profileEditReturnFocus = ref(null)
const parentResetOpen = ref(false)
const parentResetUser = ref(null)
const parentResetReturnFocus = ref(null)
const agentParentOpen = ref(false)
const agentParentUser = ref(null)
const agentParentReturnFocus = ref(null)
const agentRoleOpen = ref(false)
const agentRoleUser = ref(null)
const agentRoleReturnFocus = ref(null)
const agentUpgradeOpen = ref(false)
const agentUpgradeUser = ref(null)
const agentUpgradeReturnFocus = ref(null)
const teamReportOpen = ref(false)
const teamReportUser = ref(null)
const teamReportReturnFocus = ref(null)
const agentSubordinateOpen = ref(false)
const agentSubordinateUser = ref(null)
const agentSubordinateRows = ref([])
const agentSubordinateError = ref('')
const agentSubordinateLoading = ref(false)
const agentSubordinateReturnFocus = ref(null)
const agentReportOpen = ref(false)
const agentReportUser = ref(null)
const agentReportData = ref(null)
const agentReportError = ref('')
const agentReportReturnFocus = ref(null)
const fundsMutationOpen = ref(false)
const fundsMutationUser = ref(null)
const fundsMutationMode = ref('freeze')
const fundsMutationSnapshot = ref(null)
const fundsMutationReturnFocus = ref(null)
const withdrawFlowOpen = ref(false)
const withdrawFlowUser = ref(null)
const withdrawFlowLimit = ref(null)
const withdrawFlowReturnFocus = ref(null)
const fundsMfaReturnFocus = ref(null)
const lastFundsResult = ref(null)
const lastFundsUserId = ref('')
const membershipMutationOpen = ref(false)
const membershipMutationUser = ref(null)
const membershipMutationMode = ref('credit')
const membershipMutationSnapshot = ref(null)
const membershipMutationReturnFocus = ref(null)
const creditReviewOpen = ref(false)
const creditReviewUser = ref(null)
const creditReviewRows = ref([])
const creditReviewReturnFocus = ref(null)
const reviewDecisionOpen = ref(false)
const reviewDecisionUser = ref(null)
const reviewDecisionReview = ref(null)
const reviewDecisionReturnFocus = ref(null)
const rechargeSummaryOpen = ref(false)
const rechargeSummaryUser = ref(null)
const rechargeSummary = ref(null)
const rechargeSummaryReturnFocus = ref(null)
const membershipMfaReturnFocus = ref(null)
const lastMembershipUserId = ref('')
const lastMembershipActionType = ref('')
const cancelNote = ref('')
const USER_LIST_CONTROL_MODULE_KEYS = Object.freeze(['delivery'])
const {
  open: membershipMfaOpen,
  loading: membershipMfaLoading,
  error: membershipMfaError,
  errorAttempt: membershipMfaErrorAttempt,
  pendingAction: pendingMembershipMfaAction,
  request: requestMembershipMfa,
  verify: verifyMembershipMfa,
  cancel: cancelMembershipMfa
} = useMfaActionFlow({
  execute: async (action) => {
    await mockLatency()
    const input = { ...action.payload, operatorId: 'admin_current' }
    lastMembershipUserId.value = String(action.payload?.userId || '')
    lastMembershipActionType.value = action.type
    if (action.type === 'credit-adjust') adjustUserCredit(input)
    if (action.type === 'vip-level-set') setUserVipLevel(input)
    if (action.type === 'rebate-grant') grantUserRebate(input)
    if (action.type === 'credit-review-decide') decideUserCreditReview(input)
  },
  onSuccess: () => {
    const userId = lastMembershipUserId.value
    if (userId) refreshMembershipUser(userId)
    if (lastMembershipActionType.value === 'credit-review-decide') reviewDecisionOpen.value = false
    else membershipMutationOpen.value = false
    lastMembershipUserId.value = ''
    lastMembershipActionType.value = ''
  }
})
const {
  open: fundsMfaOpen,
  loading: fundsMfaLoading,
  error: fundsMfaError,
  errorAttempt: fundsMfaErrorAttempt,
  pendingAction: pendingFundsMfaAction,
  request: requestFundsMfa,
  verify: verifyFundsMfa,
  cancel: cancelFundsMfa
} = useMfaActionFlow({
  execute: async (action) => {
    await mockLatency()
    const input = { ...action.payload, operatorId: 'admin_current' }
    lastFundsUserId.value = String(action.payload?.userId || '')
    if (action.type === 'freeze-funds') lastFundsResult.value = freezeAllAvailable(input)
    if (action.type === 'unfreeze-funds') lastFundsResult.value = unfreezeAdminFunds(input)
    if (action.type === 'deduct-funds') lastFundsResult.value = deductAvailableFunds(input)
    if (action.type === 'flow-limit-set') lastFundsResult.value = setWithdrawFlowLimit(input)
    if (action.type === 'flow-limit-remove') lastFundsResult.value = removeWithdrawFlowLimit(input)
  },
  onSuccess: () => {
    const userId = lastFundsUserId.value
    if (userId) refreshFundsUser(userId)
    fundsMutationOpen.value = false
    withdrawFlowOpen.value = false
    lastFundsResult.value = null
    lastFundsUserId.value = ''
  }
})
const unifiedCancelDialogRef = ref(null)
const unifiedCancelReturnRef = ref(null)
const actionMenuTriggerRefs = new Map()
const controlReturnUserId = ref('')

const userIdOf = (user) => String(user?.userId ?? user?.id ?? '')
const setActionMenuTriggerRef = (user, element) => {
  const userId = userIdOf(user)
  if (element) actionMenuTriggerRefs.set(userId, element)
  else actionMenuTriggerRefs.delete(userId)
}
const resolveControlReturnFocus = () => {
  return resolveUserOperationReturnFocus(
    operationActionReturnFocus.value,
    actionMenuTriggerRefs.get(controlReturnUserId.value) || null
  )
}
const rulesOf = (user) => userControlState.value.rules[userIdOf(user)] || {}
const controlMetaOf = (user) => getUserControlListMeta(userControlState.value, userIdOf(user))
const pointControlBadgeClass = (label) => ({
  永久盈利: 'bg-orange-100 text-orange-700 ring-orange-200',
  永久亏损: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  存在模块差异: 'bg-amber-100 text-amber-700 ring-amber-200'
}[label] || 'bg-sky-100 text-sky-700 ring-sky-200')
const isLocked = (user) => [USER_STATUS.SUSPENDED, USER_STATUS.BANNED].includes(user?.status)
const isAgentUser = (user) => user?.role === USER_ROLE.AGENT
const cancelControlItems = computed(() => getUnifiedControlCancelItems(controlUser.value ? rulesOf(controlUser.value) : {}, USER_LIST_CONTROL_MODULE_KEYS))
const {
  rendered: unifiedCancelRendered,
  phase: unifiedCancelPhase,
  layerStyle: unifiedCancelLayerStyle,
  requestDialogClose: requestUnifiedCancelClose,
  onAfterEnter: onUnifiedCancelAfterEnter,
  onAfterLeave: onUnifiedCancelAfterLeave
} = useDialogLifecycle({
  open: cancelControlOpen,
  dialogRef: unifiedCancelDialogRef,
  initialFocusRef: unifiedCancelReturnRef,
  returnFocusRef: resolveControlReturnFocus,
  closeDisabled: cancelControlSubmitting,
  requestClose: () => { cancelControlOpen.value = false }
})
const unifiedCancelDialogData = computed(() => ({
  user: controlUser.value ? { ...controlUser.value } : null
}))
const { content: displayedUnifiedCancelData, clear: clearUnifiedCancelSnapshot } = useDialogContentSnapshot({
  open: cancelControlOpen,
  phase: unifiedCancelPhase,
  source: unifiedCancelDialogData,
  clone: (data) => ({
    user: data.user ? { ...data.user } : null
  })
})
const operationAssets = computed(() => {
  const user = operationUser.value
  if (!user) return null
  const balance = Number(user.balance || 0)
  const frozen = Number(user.frozenBalance || 0)
  return {
    marketAccount: balance + frozen * 0.15,
    wealthAccount: frozen * 2.5,
    tradingContract: balance * 0.16,
    perpetualContract: balance * 0.52
  }
})

const controlValueLabel = (value) => ({
  profit: '盈利',
  loss: '亏损',
  highYield: '高收益',
  lowYield: '低收益'
})[value] || '未设置'

const controlDurationLabel = (duration) => ({ once: '单次生效', permanent: '长期生效' })[duration] || '—'
const controlRuleStatusLabel = (status) => ({ active: '当前有效', processing: '处理中' })[status] || status

const formatTime = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const nextSequence = () => String(userControlState.value.operationLogs.length + 1).padStart(4, '0')

const openControlSetting = (user) => {
  controlUser.value = user
  controlModalOpen.value = true
}

const closeControlSetting = () => {
  controlModalOpen.value = false
  controlUser.value = null
}

const selectControlSetting = (user) => {
  controlReturnUserId.value = userIdOf(user)
  openControlSetting(user)
}

const selectUserDetail = (user, returnFocus = null) => {
  openUserDetail(user, 'overview', returnFocus)
}

const openOperationDrawer = (user) => {
  controlReturnUserId.value = userIdOf(user)
  deferredDrawerAction.value = null
  operationDrawerUser.value = user
  operationDrawerOpen.value = true
}

const closeOperationDrawer = () => {
  operationDrawerOpen.value = false
}

const handleOperationDrawerAction = async ({ id, user, trigger }) => {
  operationActionReturnFocus.value = trigger || (typeof document === 'undefined' ? null : document.activeElement)
  controlReturnUserId.value = userIdOf(user)

  if (id === 'set-employee') { openStaffEditor('assign', user, trigger); return }
  if (id === 'staff-report') { openStaffReport(user, trigger); return }

  if (id === 'onchain-wallet') {
    onchainWalletUser.value = user
    onchainWalletData.value = getUserOnchainWallet(userIdOf(user))
    onchainWalletReturnFocus.value = trigger
    onchainWalletOpen.value = true
    return
  }

  if (id === 'credit-review') {
    creditReviewUser.value = user
    creditReviewRows.value = getUserCreditReviews(userIdOf(user))
    creditReviewReturnFocus.value = trigger
    creditReviewOpen.value = true
    return
  }

  if (id === 'credit-adjust' || id === 'vip-level' || id === 'rebate-reward') {
    membershipMutationUser.value = user
    membershipMutationMode.value = { 'credit-adjust': 'credit', 'vip-level': 'vip', 'rebate-reward': 'rebate' }[id]
    membershipMutationSnapshot.value = getCreditMembershipSnapshot(userIdOf(user))
    membershipMutationReturnFocus.value = trigger
    membershipMutationOpen.value = true
    return
  }

  if (id === 'vip-deposit-total') {
    rechargeSummaryUser.value = user
    rechargeSummary.value = getUserRechargeSummary(userIdOf(user))
    rechargeSummaryReturnFocus.value = trigger
    rechargeSummaryOpen.value = true
    return
  }

  if (['freeze-funds', 'unfreeze-funds', 'deduct-funds'].includes(id)) {
    fundsMutationUser.value = user
    fundsMutationMode.value = id.replace('-funds', '')
    fundsMutationSnapshot.value = getFundsSnapshot(userIdOf(user))
    fundsMutationReturnFocus.value = trigger
    fundsMutationOpen.value = true
    return
  }

  if (id === 'withdraw-flow-limit') {
    withdrawFlowUser.value = user
    withdrawFlowLimit.value = getWithdrawFlowLimit(userIdOf(user))
    withdrawFlowReturnFocus.value = trigger
    withdrawFlowOpen.value = true
    return
  }

  if (id === 'edit-profile') {
    profileEditUser.value = user
    profileEditReturnFocus.value = trigger
    profileEditOpen.value = true
    return
  }

  if (id === 'reset-parent') {
    parentResetUser.value = user
    parentResetReturnFocus.value = trigger
    parentResetOpen.value = true
    return
  }

  if (id === 'set-agent-parent') {
    agentParentUser.value = user
    agentParentReturnFocus.value = trigger
    agentParentOpen.value = true
    return
  }

  if (id === 'reset-agent') {
    if (!isAgentUser(user)) {
      agentUpgradeUser.value = user
      agentUpgradeReturnFocus.value = trigger
      agentUpgradeOpen.value = true
    } else {
      agentRoleUser.value = user
      agentRoleReturnFocus.value = trigger
      agentRoleOpen.value = true
    }
    return
  }

  if (id === 'team-report') {
    teamReportUser.value = user
    teamReportReturnFocus.value = trigger
    teamReportOpen.value = true
    return
  }

  if (id === 'agent-subordinates') {
    agentSubordinateUser.value = user
    agentSubordinateRows.value = []
    agentSubordinateError.value = ''
    agentSubordinateReturnFocus.value = trigger
    agentSubordinateOpen.value = true
    await loadAgentSubordinates()
    return
  }

  if (id === 'agent-report') {
    agentReportUser.value = user
    agentReportData.value = null
    agentReportError.value = ''
    agentReportReturnFocus.value = trigger
    try {
      agentReportData.value = getUserAgentReport(userIdOf(user))
    } catch (error) {
      agentReportError.value = error instanceof Error ? error.message : '代理报表加载失败，请稍后重试'
    }
    agentReportOpen.value = true
    return
  }

  if (['direct-referrals', 'all-referrals'].includes(id)) {
    relationshipDrawerUser.value = user
    relationshipDrawerMode.value = id === 'all-referrals' ? 'all' : 'direct'
    relationshipReturnFocus.value = trigger
    relationshipDrawerOpen.value = true
    return
  }

  if (id === 'point-control-log') {
    controlLogUser.value = user
    controlLogReturnFocus.value = trigger
    controlLogOpen.value = true
    return
  }

  if (id === 'assets') {
    openUserDetail(user, 'assets', trigger)
    return
  }

  if (id === 'detail' || id === 'earn-progress' || id === 'quant-fund-progress') {
    deferredDrawerAction.value = { id, user }
    closeOperationDrawer()
    return
  }

  if (id === 'point-control') {
    selectControlSetting(user)
    return
  }

  const regularActions = {
    'freeze-account': 'freeze',
    deposit: 'deposit',
    transfer: 'transfer'
  }
  if (regularActions[id]) await openRegularAction(user, regularActions[id], trigger)
}

const loadAgentSubordinates = async () => {
  const user = agentSubordinateUser.value
  if (!user || agentSubordinateLoading.value) return
  agentSubordinateLoading.value = true
  agentSubordinateError.value = ''
  try {
    agentSubordinateRows.value = await Promise.resolve(getUserAgentSubordinates(userIdOf(user)))
  } catch (error) {
    agentSubordinateRows.value = []
    agentSubordinateError.value = error instanceof Error
      ? error.message
      : '代理下级用户加载失败，请稍后重试'
  } finally {
    agentSubordinateLoading.value = false
  }
}

const closeAgentSubordinates = () => {
  agentSubordinateOpen.value = false
}

const clearAgentSubordinates = () => {
  agentSubordinateUser.value = null
  agentSubordinateRows.value = []
  agentSubordinateError.value = ''
  agentSubordinateLoading.value = false
  agentSubordinateReturnFocus.value = null
}

const closeOnchainWallet = () => {
  onchainWalletOpen.value = false
}

const closeControlLog = () => {
  controlLogOpen.value = false
}

const clearControlLog = () => {
  controlLogUser.value = null
  controlLogReturnFocus.value = null
}

const closeAgentReport = () => {
  agentReportOpen.value = false
}

const clearAgentReport = () => {
  agentReportUser.value = null
  agentReportData.value = null
  agentReportError.value = ''
  agentReportReturnFocus.value = null
}

const clearOnchainWallet = () => {
  onchainWalletUser.value = null
  onchainWalletData.value = null
  onchainWalletReturnFocus.value = null
}

const closeRelationshipDrawer = () => {
  relationshipDrawerOpen.value = false
}

const clearRelationshipDrawer = () => {
  relationshipDrawerUser.value = null
  relationshipReturnFocus.value = null
  relationshipDrawerMode.value = 'direct'
}

const closeProfileEdit = () => {
  profileEditOpen.value = false
}

const clearProfileEdit = () => {
  profileEditUser.value = null
  profileEditReturnFocus.value = null
}

const handleProfileSaved = (updatedUser) => {
  staffRevision.value++
  if (employeeFilter.value === updatedUser.id && !updatedUser.isSalesperson) employeeFilter.value = ''
  const updatedId = userIdOf(updatedUser)
  users.value = users.value.map((user) => userIdOf(user) === updatedId ? { ...updatedUser } : user)
  operationDrawerUser.value = { ...updatedUser }
  profileEditUser.value = { ...updatedUser }
}

const closeParentReset = () => {
  parentResetOpen.value = false
}

const clearParentReset = () => {
  parentResetUser.value = null
  parentResetReturnFocus.value = null
}

const handleParentResetSaved = (updatedUser) => {
  const updatedId = userIdOf(updatedUser)
  users.value = users.value.map((user) => userIdOf(user) === updatedId ? { ...updatedUser } : user)
  operationDrawerUser.value = { ...updatedUser }
  parentResetUser.value = { ...updatedUser }
}

const closeAgentParent = () => {
  agentParentOpen.value = false
}

const clearAgentParent = () => {
  agentParentUser.value = null
  agentParentReturnFocus.value = null
}

const handleAgentParentSaved = (updatedUser) => {
  const updatedId = userIdOf(updatedUser)
  users.value = users.value.map((user) => userIdOf(user) === updatedId ? { ...updatedUser } : user)
  operationDrawerUser.value = { ...updatedUser }
  agentParentUser.value = { ...updatedUser }
}

const closeAgentRole = () => {
  agentRoleOpen.value = false
}

const clearAgentRole = () => {
  agentRoleUser.value = null
  agentRoleReturnFocus.value = null
}

const handleAgentRoleSaved = ({ user: updatedUser }) => {
  users.value = users.value.map((row) => {
    const current = usersList.find((candidate) => userIdOf(candidate) === userIdOf(row))
    return current ? { ...current } : row
  })
  operationDrawerUser.value = { ...updatedUser }
  agentRoleUser.value = { ...updatedUser }
}

const closeAgentUpgrade = () => {
  agentUpgradeOpen.value = false
}

const clearAgentUpgrade = () => {
  agentUpgradeUser.value = null
  agentUpgradeReturnFocus.value = null
}

const handleAgentUpgradeSaved = () => {
  const upgradedId = userIdOf(agentUpgradeUser.value)
  users.value = users.value.map((row) => {
    const current = usersList.find((candidate) => userIdOf(candidate) === userIdOf(row))
    return current ? { ...current } : row
  })
  const updatedUser = usersList.find((candidate) => userIdOf(candidate) === upgradedId)
  if (updatedUser) {
    operationDrawerUser.value = { ...updatedUser }
    agentUpgradeUser.value = { ...updatedUser }
  }
}

const closeTeamReport = () => {
  teamReportOpen.value = false
}

const clearTeamReport = () => {
  teamReportUser.value = null
  teamReportReturnFocus.value = null
}

const refreshFundsUser = (userId) => {
  const snapshot = getFundsSnapshot(userId)
  const updated = snapshot.user
  users.value = users.value.map((user) => userIdOf(user) === String(userId) ? { ...updated } : user)
  if (userIdOf(operationDrawerUser.value) === String(userId)) operationDrawerUser.value = { ...updated }
  if (userIdOf(fundsMutationUser.value) === String(userId)) fundsMutationUser.value = { ...updated }
  fundsMutationSnapshot.value = snapshot
  withdrawFlowLimit.value = getWithdrawFlowLimit(userId)
}

const requestFundsVerification = (request) => {
  fundsMfaReturnFocus.value = request.returnFocus
  requestFundsMfa({ type: request.type, payload: request.payload })
}
const closeFundsMutation = () => { if (!fundsMfaOpen.value && !fundsMfaLoading.value) fundsMutationOpen.value = false }
const clearFundsMutation = () => {
  fundsMutationUser.value = null
  fundsMutationSnapshot.value = null
  fundsMutationReturnFocus.value = null
}
const closeWithdrawFlow = () => { if (!fundsMfaOpen.value && !fundsMfaLoading.value) withdrawFlowOpen.value = false }
const clearWithdrawFlow = () => {
  withdrawFlowUser.value = null
  withdrawFlowLimit.value = null
  withdrawFlowReturnFocus.value = null
}
const handleFundsMfaCancel = () => {
  cancelFundsMfa()
}
const fundsMfaTitle = computed(() => ({
  'freeze-funds': '冻结资金安全验证',
  'unfreeze-funds': '解冻资金安全验证',
  'deduct-funds': '划扣资金安全验证',
  'flow-limit-set': '设置流水限制安全验证',
  'flow-limit-remove': '解除流水限制安全验证'
}[pendingFundsMfaAction.value?.type] || '资金操作安全验证'))

const refreshMembershipUser = (userId) => {
  const snapshot = getCreditMembershipSnapshot(userId)
  const updated = snapshot.user
  users.value = users.value.map((user) => userIdOf(user) === String(userId) ? { ...updated } : user)
  if (userIdOf(operationDrawerUser.value) === String(userId)) operationDrawerUser.value = { ...updated }
  if (userIdOf(membershipMutationUser.value) === String(userId)) membershipMutationUser.value = { ...updated }
  if (userIdOf(creditReviewUser.value) === String(userId)) creditReviewUser.value = { ...updated }
  if (userIdOf(reviewDecisionUser.value) === String(userId)) reviewDecisionUser.value = { ...updated }
  if (userIdOf(rechargeSummaryUser.value) === String(userId)) rechargeSummaryUser.value = { ...updated }
  membershipMutationSnapshot.value = snapshot
  creditReviewRows.value = getUserCreditReviews(userId)
  rechargeSummary.value = getUserRechargeSummary(userId)
  if (reviewDecisionReview.value) {
    reviewDecisionReview.value = creditReviewRows.value.find((review) => review.id === reviewDecisionReview.value.id) || reviewDecisionReview.value
  }
}

const openReviewDecision = ({ review, returnFocus }) => {
  reviewDecisionUser.value = creditReviewUser.value
  reviewDecisionReview.value = { ...review }
  reviewDecisionReturnFocus.value = returnFocus
  reviewDecisionOpen.value = true
}
const requestMembershipVerification = (request) => {
  membershipMfaReturnFocus.value = request.returnFocus
  requestMembershipMfa({ type: request.type, payload: request.payload })
}
const closeMembershipMutation = () => {
  if (!membershipMfaOpen.value && !membershipMfaLoading.value) membershipMutationOpen.value = false
}
const clearMembershipMutation = () => {
  membershipMutationUser.value = null
  membershipMutationSnapshot.value = null
  membershipMutationReturnFocus.value = null
}
const closeCreditReview = () => {
  if (!membershipMfaOpen.value && !membershipMfaLoading.value && !reviewDecisionOpen.value) creditReviewOpen.value = false
}
const clearCreditReview = () => {
  creditReviewUser.value = null
  creditReviewRows.value = []
  creditReviewReturnFocus.value = null
}
const closeReviewDecision = () => {
  if (!membershipMfaOpen.value && !membershipMfaLoading.value) reviewDecisionOpen.value = false
}
const clearReviewDecision = () => {
  reviewDecisionUser.value = null
  reviewDecisionReview.value = null
  reviewDecisionReturnFocus.value = null
}
const closeRechargeSummary = () => { rechargeSummaryOpen.value = false }
const clearRechargeSummary = () => {
  rechargeSummaryUser.value = null
  rechargeSummary.value = null
  rechargeSummaryReturnFocus.value = null
}
const handleMembershipMfaCancel = () => { cancelMembershipMfa() }
const membershipMfaTitle = computed(() => ({
  'credit-adjust': '修改信用分安全验证',
  'vip-level-set': '编辑会员等级安全验证',
  'rebate-grant': '添加返利奖励安全验证',
  'credit-review-decide': '信用分审核安全验证'
}[pendingMembershipMfaAction.value?.type] || '信用与会员操作安全验证'))

const executeDeferredDrawerAction = async () => {
  const action = deferredDrawerAction.value
  deferredDrawerAction.value = null
  operationActionReturnFocus.value = null
  operationDrawerUser.value = null
  if (!action) return

  // 产品专属进度 opens its own page once the drawer has closed (user decision, 2026-12-01).
  if (action.id === 'earn-progress' || action.id === 'quant-fund-progress') {
    openProductProgress(action.user, action.id === 'earn-progress' ? 'earn' : 'quant-fund')
    return
  }

  if (action.id === 'detail' || action.id === 'assets') {
    openUserDetail(
      action.user,
      action.id === 'assets' ? 'assets' : 'overview',
      actionMenuTriggerRefs.get(userIdOf(action.user)) || null
    )
    return
  }

}

const openRegularAction = async (user, action, returnFocus = null) => {
  operationUser.value = user
  await nextTick()
  userOperations.value?.open(action, returnFocus)
}

const applyControl = (payload) => {
  setUnifiedUserControl({
    ...payload,
    now: formatTime(),
    batchId: `demo-global-${nextSequence()}`
  })
  controlModalOpen.value = false
  controlUser.value = null
}

const submitControlSetting = (payload) => {
  if (payload.strategy === 'normal') {
    const cancelItems = getUnifiedControlCancelItems(controlUser.value ? rulesOf(controlUser.value) : {}, USER_LIST_CONTROL_MODULE_KEYS)
    if (controlUser.value && cancelItems.length) {
      cancelUnifiedUserControl({
        userId: userIdOf(controlUser.value),
        modules: USER_LIST_CONTROL_MODULE_KEYS,
        note: payload.note || '恢复正常',
        now: formatTime(),
        operationId: `demo-global-cancel-${nextSequence()}`
      })
    }
    controlModalOpen.value = false
    controlUser.value = null
    return
  }
  applyControl(payload)
}

const openControlCancel = (user) => {
  if (unifiedCancelPhase.value !== 'closed') return
  controlUser.value = user
  cancelNote.value = ''
  cancelControlOpen.value = true
}

const closeControlCancel = createDialogCloseAction(requestUnifiedCancelClose)

const confirmControlCancel = async () => {
  if (cancelControlSubmitting.value || unifiedCancelPhase.value !== 'open' || !controlUser.value || !cancelControlItems.value.length) return
  // Checked on click (user decision 2026-11-29): no input-based disabling; the first problem is reported by toast.
  if (!cancelNote.value.trim()) return message.error('请填写取消点控原因')
  const payload = {
    userId: userIdOf(controlUser.value),
    modules: USER_LIST_CONTROL_MODULE_KEYS,
    note: cancelNote.value.trim(),
    now: formatTime(),
    operationId: `demo-global-cancel-${nextSequence()}`
  }
  await withMockSubmit(cancelControlSubmitting, () => cancelUnifiedUserControl(payload))
  closeControlCancel()
}

const handleUnifiedCancelAfterLeave = async () => {
  if (!await onUnifiedCancelAfterLeave()) return
  cancelNote.value = ''
  clearUnifiedCancelSnapshot()
  controlUser.value = null
}

const roleConfig = {
  [USER_ROLE.USER]: { text: '普通用户', class: 'bg-blue-100 text-blue-700' },
  [USER_ROLE.AGENT]: { text: '代理', class: 'bg-purple-100 text-purple-700' }
}

const kycConfig = {
  [USER_KYC_STATUS.NOT_VERIFIED]: { text: '未认证', class: 'bg-gray-100 text-gray-700' },
  [USER_KYC_STATUS.PENDING]: { text: '审核中', class: 'bg-blue-100 text-blue-700' },
  [USER_KYC_STATUS.VERIFIED]: { text: '已认证', class: 'bg-emerald-100 text-emerald-700' },
  [USER_KYC_STATUS.REJECTED]: { text: '已拒绝', class: 'bg-rose-100 text-rose-700' }
}

// 格式化货币
const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 打开用户详情
const openUserDetail = (user, initialTab = 'overview', returnFocus = null) => {
  selectedUser.value = user
  detailInitialTab.value = initialTab
  detailReturnFocus.value = returnFocus
  showDetailDrawer.value = true
}

// 关闭弹窗
const closeDetailDrawer = () => {
  showDetailDrawer.value = false
}

const clearDetailDrawer = () => {
  selectedUser.value = null
  detailInitialTab.value = 'overview'
  detailReturnFocus.value = null
}
</script>

<template>
  <section class="space-y-6">
    <!-- 页面标题 -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div><h1 class="text-2xl font-bold text-slate-900">用户管理</h1><p class="text-sm text-slate-500 mt-1">管理系统用户、查看用户信息和操作记录</p></div>
      <div class="flex flex-wrap gap-3">
        <RouterLink to="/admin/users/deposit-report" custom v-slot="{ href, navigate }">
          <a-button :href="href" @click="navigate"><template #icon><BarChartOutlined /></template>用户充值报表</a-button>
        </RouterLink>
        <a-button type="primary" html-type="button" :disabled="!!staffError" @click="openStaffEditor('create', null, $event.currentTarget)">添加用户</a-button>
      </div>
    </div>
    <Teleport to="body">
      <div class="pointer-events-none fixed inset-x-0 top-5 z-[10000] flex justify-center" role="status" aria-live="polite" aria-atomic="true">
        <div v-if="staffToast" class="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-lg">
          <span aria-hidden="true" class="text-emerald-600">✓</span>{{ staffToast.message }}
        </div>
      </div>
    </Teleport>
    <p v-if="staffMessage" role="status" class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ staffMessage }}</p>
    <FeedbackToast v-if="staffError" type="error" :source="() => (staffError) ? (([String((staffError) ?? ''),''].join(''))) : ''"><a-button html-type="button" @click="initializeStaff">重试</a-button></FeedbackToast>

    <!-- 筛选和搜索区域 -->
    <a-card :bordered="false">
      <div class="mb-4 grid gap-3 sm:grid-cols-3">
        <label class="text-xs font-medium text-slate-600">用户类型<a-select v-model:value="roleFilter" class="mt-1 w-full"><a-select-option value="">全部类型</a-select-option><a-select-option value="user">普通用户</a-select-option><a-select-option value="agent">代理</a-select-option></a-select></label>
        <label class="text-xs font-medium text-slate-600">所属代理<a-select v-model:value="agentFilter" class="mt-1 w-full"><a-select-option value="">全部代理</a-select-option><a-select-option v-for="agent in staffAgents" :key="agent.id" :value="agent.id">{{ agent.username }} · {{ agent.id }}</a-select-option></a-select></label>
        <label class="text-xs font-medium text-slate-600">业务员<a-select v-model:value="employeeFilter" class="mt-1 w-full"><a-select-option value="">全部业务员</a-select-option><a-select-option value="unassigned">未分配业务员</a-select-option><a-select-option v-for="person in staffEmployees" :key="person.id" :value="person.id">{{ person.username }} · {{ person.id }}</a-select-option></a-select></label>
      </div>
      <!-- 搜索框 -->
      <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <UserListSearchField
          v-model="userIdKeyword"
          label="用户 ID"
          placeholder="搜索用户 ID"
          icon-path="M15 7a3 3 0 11-6 0 3 3 0 016 0zM5 19a7 7 0 0114 0"
        />
        <UserListSearchField
          v-model="phoneKeyword"
          label="手机号"
          placeholder="搜索手机号"
          input-mode="tel"
          autocomplete="tel"
          icon-path="M3 5.5A2.5 2.5 0 015.5 3h1A1.5 1.5 0 018 4.2l.6 2.4a1.5 1.5 0 01-.4 1.4l-.7.7a11 11 0 005.8 5.8l.7-.7a1.5 1.5 0 011.4-.4l2.4.6a1.5 1.5 0 011.2 1.5v1A2.5 2.5 0 0116.5 19h-1C8.6 19 3 13.4 3 6.5v-1z"
        />
        <UserListSearchField
          v-model="emailKeyword"
          label="邮箱"
          placeholder="搜索邮箱"
          input-mode="email"
          autocomplete="email"
          icon-path="M4 6h16v12H4V6zm0 0l8 7 8-7"
        />
        <UserListSearchField
          v-model="walletAddressKeyword"
          label="钱包地址"
          placeholder="搜索钱包地址"
          icon-path="M17 9V7a5 5 0 00-10 0v2M5 9h14v10H5V9z"
        />
      </div>
    </a-card>

    <a-card v-if="loading" :bordered="false" class="text-center"><a-spin tip="正在加载用户数据…"><div class="h-24" /></a-spin></a-card>

    <!-- 用户表格 -->
    <div v-else-if="!loading && users.length > 0" class="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div class="overflow-x-auto">
<a-table :columns="userColumns" :data-source="users" row-key="id" :pagination="false" :scroll="{ x: 1970 }" size="middle" :custom-row="user => ({ onClick: event => openUserDetail(user, 'overview', event.currentTarget) })">
<template #bodyCell="{ column, record: user }">
<template v-if="column.key === 'col1'">
                <p class="text-sm font-medium text-slate-900">{{ user.username }}</p>
                <span class="text-xs font-mono text-slate-600">{{ user.id }}</span>
              </template>
<template v-if="column.key === 'col2'">
                <p class="text-sm text-slate-600">{{ user.email }}</p>
              </template>
<template v-if="column.key === 'col3'">
                <span
                  :class="roleConfig[user.role].class"
                  class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                >
                  {{ roleConfig[user.role].text }}
                </span>
              </template>
<template v-if="column.key === 'col4'">
                <span :class="user.isSalesperson === true ? 'text-blue-700 bg-blue-50' : 'text-slate-500 bg-slate-100'" class="inline-flex rounded-full px-2 py-1 font-medium">{{ user.isSalesperson === true ? '是' : '否' }}</span>
              </template>
<template v-if="column.key === 'col5'"><p>{{ user.role === 'agent' ? '代理账号' : user.agentParentId ? staffName(user.agentParentId) : '未设置代理' }}</p></template>
<template v-if="column.key === 'col6'">
                <span v-if="user.isVip" class="inline-flex items-center justify-center">
                  <svg class="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                  </svg>
                </span>
                <span v-else class="text-xs text-slate-400">-</span>
              </template>
<template v-if="column.key === 'col7'">
                <span
                  class="inline-flex px-2 py-1 text-sm font-semibold rounded-md"
                  :class="{
                    'bg-emerald-100 text-emerald-700': user.creditScore >= 700,
                    'bg-blue-100 text-blue-700': user.creditScore >= 600 && user.creditScore < 700,
                    'bg-amber-100 text-amber-700': user.creditScore >= 500 && user.creditScore < 600,
                    'bg-rose-100 text-rose-700': user.creditScore < 500
                  }"
                >
                  {{ user.creditScore }}
                </span>
              </template>
<template v-if="column.key === 'col8'">
                <span class="text-sm font-medium text-slate-900">
                  {{ formatCurrency(user.balance) }}
                </span>
              </template>
<template v-if="column.key === 'col9'">
                <span v-if="user.parentUsername" class="text-sm text-slate-600">
                  {{ user.parentUsername }}
                </span>
                <span v-else class="text-xs text-slate-400">-</span>
              </template>
<template v-if="column.key === 'col10'">
                <span
                  v-if="controlMetaOf(user).hasCurrent"
                  class="inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ring-1"
                  :class="pointControlBadgeClass(controlMetaOf(user).controlLabel)"
                >
                  {{ controlMetaOf(user).controlLabel }}
                </span>
                <span v-else class="text-xs text-slate-400">-</span>
              </template>
<template v-if="column.key === 'assets'">
                <div class="user-asset-links" @click.stop>
                  <a-button type="link" size="small" :style="{ color: assetLinkToken.colorSuccess }" aria-haspopup="dialog" :aria-label="`查看${user.username}的真实资产`" @click="openUserAssets(user, 'real', $event.currentTarget)">真实资产</a-button>
                  <a-button type="link" size="small" :style="{ color: assetLinkToken.colorWarning }" aria-haspopup="dialog" :aria-label="`查看${user.username}的模拟资产`" @click="openUserAssets(user, 'demo', $event.currentTarget)">模拟资产</a-button>
                </div>
              </template>
<template v-if="column.key === 'col11'">
                <div data-testid="user-row-action-bar" class="flex max-w-[20rem] flex-wrap items-center gap-2" @click.stop>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-10 items-center justify-center rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none"
                    html-type="button"

                    aria-label="查看用户详情"
                    @click="selectUserDetail(user, $event.currentTarget)"
                  >
                    详情</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-16 items-center justify-center rounded-lg px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none"
                    html-type="button"

                    aria-label="编辑用户资料"
                    @click="handleOperationDrawerAction({ id: 'edit-profile', user, trigger: $event.currentTarget })"
                  >
                    编辑资料</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-10 items-center justify-center rounded-lg px-2.5 text-xs bg-blue-50/70 font-medium text-blue-700 hover:bg-blue-100 focus:outline-none"
                    html-type="button"

                    aria-label="客服入金"
                    @click="openRegularAction(user, 'deposit', $event.currentTarget)"
                  >
                    入金</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-12 items-center justify-center rounded-lg px-2.5 text-xs font-medium focus:outline-none"
                    html-type="button"

                    :class="isLocked(user)
                      ? 'bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-rose-50/80 text-rose-700 hover:bg-rose-100'"
                    :aria-label="isLocked(user) ? '解封用户' : '封禁用户'"
                    @click="handleOperationDrawerAction({ id: 'freeze-account', user, trigger: $event.currentTarget })"
                  >
                    {{ isLocked(user) ? '解封' : '封户' }}</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-12 items-center justify-center rounded-lg bg-amber-50/80 px-2.5 text-xs font-medium text-amber-700 hover:bg-amber-100 focus:outline-none"
                    html-type="button"

                    aria-label="设置用户点控"
                    @click="handleOperationDrawerAction({ id: 'point-control', user, trigger: $event.currentTarget })"
                  >
                    点控</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center rounded-lg px-2.5 text-xs bg-rose-50/80 font-medium text-rose-700 hover:bg-rose-100 focus:outline-none"
                    html-type="button"

                    aria-label="修改用户信用分"
                    @click="handleOperationDrawerAction({ id: 'credit-adjust', user, trigger: $event.currentTarget })"
                  >
                    修改信用分</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center rounded-lg px-2.5 text-xs bg-violet-50/80 font-medium text-violet-700 hover:bg-violet-100 focus:outline-none"
                    html-type="button"

                    aria-label="查看用户信用分审核"
                    @click="handleOperationDrawerAction({ id: 'credit-review', user, trigger: $event.currentTarget })"
                  >
                    信用分审核</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center rounded-lg bg-emerald-50/80 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 focus:outline-none"
                    v-if="!isAgentUser(user)"
                    html-type="button"

                    aria-label="设置用户为代理"
                    @click="handleOperationDrawerAction({ id: 'reset-agent', user, trigger: $event.currentTarget })"
                  >
                    设为代理</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center rounded-lg bg-cyan-50/80 px-2.5 text-xs font-medium text-cyan-700 hover:bg-cyan-100 focus:outline-none"
                    html-type="button"

                    aria-label="设置用户上级代理"
                    @click="handleOperationDrawerAction({ id: 'set-agent-parent', user, trigger: $event.currentTarget })"
                  >
                    设置上级代理</a-button>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center rounded-lg bg-indigo-50/80 px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 focus:outline-none disabled:opacity-50"
                    v-if="user.role === 'user'"
                    html-type="button"

                    :disabled="!!staffError"
                    aria-label="设置上级业务员"
                    @click="handleOperationDrawerAction({ id: 'set-employee', user, trigger: $event.currentTarget })"
                  >设置上级业务员</a-button>
                  <Dropdown :trigger="['click']" placement="bottomLeft">
                    <a-button type="text" size="small" class="inline-flex h-8 min-w-20 items-center justify-center gap-1 rounded-lg bg-violet-50/80 px-2.5 text-xs font-medium text-violet-700 hover:bg-violet-100 focus:outline-none"
                      html-type="button"
                      aria-label="设置产品专属进度"
                    >理财专属进度<DownOutlined class="text-[10px]" /></a-button>
                    <template #overlay>
                      <Menu @click="({ key }) => openProductProgress(user, key)">
                        <MenuItem key="earn">理财产品进度设置</MenuItem>
                        <MenuItem key="quant-fund">AI 金融产品进度设置</MenuItem>
                      </Menu>
                    </template>
                  </Dropdown>
                  <a-button type="text" size="small" class="inline-flex h-8 min-w-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none"
                    :ref="(element) => setActionMenuTriggerRef(user, element?.$el || element)"
                    html-type="button"
                    aria-label="更多用户操作"
                    @click="openOperationDrawer(user)"
                  >
                    更多
                  </a-button>
                </div>
              </template>
</template></a-table>
      </div>
      <div class="p-4 flex justify-end"><a-pagination v-model:current="pagination.currentPage" :page-size="pagination.pageSize" :total="pagination.total" :show-size-changer="false" :show-total="total => `共 ${total} 条`" /></div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="!loading && users.length === 0" class="rounded-xl border border-slate-200 bg-white p-12 text-center">
      <svg class="mx-auto h-12 w-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
      </svg>
      <h3 class="mt-4 text-lg font-semibold text-slate-900">未找到用户</h3>
      <p class="mt-2 text-sm text-slate-500">请尝试调整用户 ID、手机号、邮箱或钱包地址</p>
      <a-button type="primary"
        v-if="hasSearchFilters"
        @click="userIdKeyword = ''; phoneKeyword = ''; emailKeyword = ''; walletAddressKeyword = ''"

      >
        清空搜索
      </a-button>
    </div>

    <!-- 用户详情抽屉 -->
    <UserDetailDrawer
      :visible="showDetailDrawer"
      :user="selectedUser"
      :initial-tab="detailInitialTab"
      :return-focus="detailReturnFocus"
      @close="closeDetailDrawer"
      @closed="clearDetailDrawer"
    />

    <UserControlModal
      :open="controlModalOpen"
      scope="global"
      :unified-module-keys="USER_LIST_CONTROL_MODULE_KEYS"
      :show-help-panel="false"
      :note-required="false"
      :user="controlUser"
      :existing-rules="controlUser ? rulesOf(controlUser) : {}"
      :return-focus="resolveControlReturnFocus"
      @close="closeControlSetting"
      @submit="submitControlSetting"
    />

    <UserStaffEditorDialog :visible="staffEditorOpen" :mode="staffEditorMode" :user="staffTarget" :return-focus="staffReturnFocus" @close="staffEditorOpen = false" @saved="staffSaved" @closed="staffTarget = null; staffReturnFocus = null" />
    <UserStaffReportDrawer :visible="staffReportOpen" :user="staffReportUser" :return-focus="staffReportReturnFocus" @close="staffReportOpen = false" @closed="staffReportUser = null; staffReportReturnFocus = null" />
    <UserOperations
      v-if="operationUser"
      ref="userOperations"
      :user="operationUser"
      :assets="operationAssets"
      :show-triggers="false"
    />

    <UserOperationDrawer
      :visible="operationDrawerOpen"
      :user="operationDrawerUser"
      :return-focus="resolveControlReturnFocus"
      @close="closeOperationDrawer"
      @closed="executeDeferredDrawerAction"
      @action="handleOperationDrawerAction"
    />

    <UserControlLogDrawer
      :visible="controlLogOpen"
      :user="controlLogUser"
      :return-focus="controlLogReturnFocus"
      @close="closeControlLog"
      @closed="clearControlLog"
    />

    <UserAgentReportDrawer
      :visible="agentReportOpen"
      :user="agentReportUser"
      :report="agentReportData"
      :error="agentReportError"
      :return-focus="agentReportReturnFocus"
      @close="closeAgentReport"
      @closed="clearAgentReport"
    />

    <UserAgentSubordinateDrawer
      :visible="agentSubordinateOpen"
      :user="agentSubordinateUser"
      :rows="agentSubordinateRows"
      :error="agentSubordinateError"
      :loading="agentSubordinateLoading"
      :return-focus="agentSubordinateReturnFocus"
      @retry="loadAgentSubordinates"
      @close="closeAgentSubordinates"
      @closed="clearAgentSubordinates"
    />

    <UserAssetsDrawer
      :open="userAssetsOpen"
      :user="userAssetsUser"
      :mode="userAssetsMode"
      :return-focus="userAssetsTrigger"
      @close="userAssetsOpen = false"
      @closed="clearUserAssets"
    />
    <UserOnchainWalletDrawer
      :visible="onchainWalletOpen"
      :user="onchainWalletUser"
      :wallet="onchainWalletData"
      :return-focus="onchainWalletReturnFocus"
      @close="closeOnchainWallet"
      @closed="clearOnchainWallet"
    />

    <UserCreditReviewDrawer
      :visible="creditReviewOpen"
      :user="creditReviewUser"
      :reviews="creditReviewRows"
      :busy="membershipMfaOpen || membershipMfaLoading || reviewDecisionOpen"
      :return-focus="creditReviewReturnFocus"
      @close="closeCreditReview"
      @closed="clearCreditReview"
      @select-review="openReviewDecision"
    />

    <UserRechargeSummaryDrawer
      :visible="rechargeSummaryOpen"
      :user="rechargeSummaryUser"
      :summary="rechargeSummary"
      :return-focus="rechargeSummaryReturnFocus"
      @close="closeRechargeSummary"
      @closed="clearRechargeSummary"
    />

    <UserMembershipMutationDialog
      :visible="membershipMutationOpen"
      :user="membershipMutationUser"
      :mode="membershipMutationMode"
      :snapshot="membershipMutationSnapshot"
      :busy="membershipMfaOpen || membershipMfaLoading"
      :return-focus="membershipMutationReturnFocus"
      @close="closeMembershipMutation"
      @closed="clearMembershipMutation"
      @request-mfa="requestMembershipVerification"
    />

    <UserCreditReviewDecisionDialog
      :visible="reviewDecisionOpen"
      :user="reviewDecisionUser"
      :review="reviewDecisionReview"
      :busy="membershipMfaOpen || membershipMfaLoading"
      :return-focus="reviewDecisionReturnFocus"
      @close="closeReviewDecision"
      @closed="clearReviewDecision"
      @request-mfa="requestMembershipVerification"
    />

    <UserFundsMutationDialog
      :visible="fundsMutationOpen"
      :user="fundsMutationUser"
      :mode="fundsMutationMode"
      :snapshot="fundsMutationSnapshot"
      :busy="fundsMfaOpen || fundsMfaLoading"
      :return-focus="fundsMutationReturnFocus"
      @close="closeFundsMutation"
      @closed="clearFundsMutation"
      @request-mfa="requestFundsVerification"
    />

    <UserWithdrawFlowLimitDialog
      :visible="withdrawFlowOpen"
      :user="withdrawFlowUser"
      :limit="withdrawFlowLimit"
      :busy="fundsMfaOpen || fundsMfaLoading"
      :return-focus="withdrawFlowReturnFocus"
      @close="closeWithdrawFlow"
      @closed="clearWithdrawFlow"
      @request-mfa="requestFundsVerification"
    />

    <UserRelationshipDrawer
      :visible="relationshipDrawerOpen"
      :user="relationshipDrawerUser"
      :mode="relationshipDrawerMode"
      :return-focus="relationshipReturnFocus"
      @close="closeRelationshipDrawer"
      @closed="clearRelationshipDrawer"
    />

    <UserProfileEditDialog
      :visible="profileEditOpen"
      :user="profileEditUser"
      :return-focus="profileEditReturnFocus"
      @close="closeProfileEdit"
      @closed="clearProfileEdit"
      @saved="handleProfileSaved"
    />

    <UserParentResetDialog
      :visible="parentResetOpen"
      :user="parentResetUser"
      :return-focus="parentResetReturnFocus"
      @close="closeParentReset"
      @closed="clearParentReset"
      @saved="handleParentResetSaved"
    />

    <UserAgentParentDialog
      :visible="agentParentOpen"
      :user="agentParentUser"
      :return-focus="agentParentReturnFocus"
      @close="closeAgentParent"
      @closed="clearAgentParent"
      @saved="handleAgentParentSaved"
    />

    <UserAgentRoleDialog
      :visible="agentRoleOpen"
      :user="agentRoleUser"
      :return-focus="agentRoleReturnFocus"
      @close="closeAgentRole"
      @closed="clearAgentRole"
      @saved="handleAgentRoleSaved"
    />

    <AgentUpgradeDialog
      :visible="agentUpgradeOpen"
      :initial-user-id="userIdOf(agentUpgradeUser)"
      :return-focus="agentUpgradeReturnFocus"
      @close="closeAgentUpgrade"
      @closed="clearAgentUpgrade"
      @saved="handleAgentUpgradeSaved"
    />

    <UserTeamReportDrawer
      :visible="teamReportOpen"
      :user="teamReportUser"
      :return-focus="teamReportReturnFocus"
      @close="closeTeamReport"
      @closed="clearTeamReport"
    />

    <Teleport to="body">
      <Transition name="dialog-overlay" appear @after-enter="onUnifiedCancelAfterEnter" @after-leave="handleUnifiedCancelAfterLeave">
        <div v-if="unifiedCancelRendered" v-show="unifiedCancelPhase !== 'closing'" class="fixed inset-0 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" :style="unifiedCancelLayerStyle">
          <Transition name="dialog-panel" appear>
            <section v-show="unifiedCancelPhase !== 'closing'" ref="unifiedCancelDialogRef" data-testid="unified-user-control-cancel-dialog" class="flex max-h-[calc(100vh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl supports-[height:100dvh]:max-h-[calc(100dvh-2rem)]" role="dialog" aria-modal="true" aria-labelledby="unified-user-control-cancel-title">
              <header class="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div class="min-w-0 flex-1">
                  <h2 id="unified-user-control-cancel-title" class="break-words text-lg font-semibold text-slate-900">取消用户点控</h2>
                  <p class="mt-1 break-words text-sm text-slate-500">{{ displayedUnifiedCancelData.user?.username }} · UID {{ userIdOf(displayedUnifiedCancelData.user) }}</p>
                </div>
                <button type="button" class="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg p-2 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="关闭" :disabled="cancelControlSubmitting" @click="closeControlCancel">×</button>
              </header>
              <div data-testid="unified-user-control-cancel-body" class="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
                <div class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900">
                  <p class="font-medium">将取消以下 {{ cancelControlItems.length }} 个当前有效模块</p>
                  <ul v-if="cancelControlItems.length" class="mt-2 space-y-1" aria-label="待取消模块规则">
                    <li v-for="item in cancelControlItems" :key="item.moduleKey" class="flex items-center justify-between gap-3 rounded-md bg-white/70 px-3 py-2">
                      <span class="font-medium">{{ item.moduleLabel }}</span>
                      <span class="text-right text-xs text-amber-800">
                        {{ controlValueLabel(item.value) }} · {{ controlDurationLabel(item.duration) }} · {{ controlRuleStatusLabel(item.status) }}
                      </span>
                    </li>
                  </ul>
                  <p v-else class="mt-2 text-sm text-amber-800">当前没有可取消的模块</p>
                  <p v-if="cancelControlItems.length" class="mt-2 text-xs text-amber-700">已执行、已取消和已覆盖的历史记录会保留。</p>
                </div>
                <label class="block">
                  <span class="text-sm font-medium text-slate-800">取消点控备注 <span class="text-rose-500">*</span></span>
                  <textarea v-model="cancelNote" :disabled="!cancelControlItems.length" rows="2" maxlength="200" placeholder="请填写取消点控原因，便于后续审计" class="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none disabled:cursor-not-allowed disabled:bg-slate-100" />
                  <span class="mt-1 block text-xs" :class="cancelNote.trim() ? 'text-slate-500' : 'text-rose-600'">
                    {{ cancelNote.trim() ? '确认后将直接取消点控' : '取消点控备注必填' }}
                  </span>
                </label>
              </div>
              <footer class="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3">
                <button ref="unifiedCancelReturnRef" type="button" :disabled="cancelControlSubmitting" class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50" @click="closeControlCancel">返回</button>
                <button type="button" :disabled="unifiedCancelPhase !== 'open' || !cancelControlItems.length || cancelControlSubmitting" :aria-busy="cancelControlSubmitting" class="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50" @click="confirmControlCancel">
                  {{ cancelControlSubmitting ? '提交中…' : '确认取消点控' }}
                </button>
              </footer>
            </section>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <MfaVerificationModal
      v-model:open="fundsMfaOpen"
      :loading="fundsMfaLoading"
      :title="fundsMfaTitle"
      description="资金控制属于敏感操作，请输入 MFA 验证码"
      :error="fundsMfaError"
      :error-attempt="fundsMfaErrorAttempt"
      :return-focus="fundsMfaReturnFocus"
      @verify="verifyFundsMfa"
      @cancel="handleFundsMfaCancel"
    />

    <MfaVerificationModal
      v-model:open="membershipMfaOpen"
      :loading="membershipMfaLoading"
      :title="membershipMfaTitle"
      description="信用与会员操作属于敏感操作，请输入 MFA 验证码"
      :error="membershipMfaError"
      :error-attempt="membershipMfaErrorAttempt"
      :return-focus="membershipMfaReturnFocus"
      @verify="verifyMembershipMfa"
      @cancel="handleMembershipMfaCancel"
    />
  </section>
</template>

<style scoped>
.user-asset-links { display: flex; flex-direction: column; align-items: center; gap: 4px; }

[data-testid="user-row-action-bar"] :deep(.ant-btn) {
  display: inline-flex; align-items: center; justify-content: center;
  height: 32px; padding: 0 10px; font-size: 12px; font-weight: 500;
  border-radius: 8px; box-shadow: none;
}
[data-testid="user-row-action-bar"] :deep(.ant-btn:not([aria-label="更多用户操作"])) { border-color: transparent; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="客服入金"]) { background: #eff6ff; color: #1d4ed8; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="客服入金"]:hover:not(:disabled)) { background: #dbeafe; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="封禁用户"]) { background: #fff1f2; color: #be123c; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="封禁用户"]:hover:not(:disabled)) { background: #ffe4e6; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="解封用户"]) { background: #ecfdf5; color: #047857; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="解封用户"]:hover:not(:disabled)) { background: #d1fae5; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户点控"]) { background: #fffbeb; color: #b45309; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户点控"]:hover:not(:disabled)) { background: #fef3c7; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="修改用户信用分"]) { background: #fff1f2; color: #be123c; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="修改用户信用分"]:hover:not(:disabled)) { background: #ffe4e6; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="查看用户信用分审核"]) { background: #f5f3ff; color: #6d28d9; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="查看用户信用分审核"]:hover:not(:disabled)) { background: #ede9fe; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户为代理"]) { background: #ecfdf5; color: #047857; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户为代理"]:hover:not(:disabled)) { background: #d1fae5; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户上级代理"]) { background: #ecfeff; color: #0e7490; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置用户上级代理"]:hover:not(:disabled)) { background: #cffafe; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置上级业务员"]) { background: #eef2ff; color: #4338ca; }
[data-testid="user-row-action-bar"] :deep(.ant-btn[aria-label="设置上级业务员"]:hover:not(:disabled)) { background: #e0e7ff; }

.dialog-overlay-enter-active { transition: opacity 200ms ease-out; }
.dialog-overlay-leave-active { transition: opacity 150ms ease-in; }
.dialog-panel-enter-active { transition: opacity 200ms ease-out, transform 200ms ease-out; }
.dialog-panel-leave-active { transition: opacity 150ms ease-in, transform 150ms ease-in; }
.dialog-overlay-enter-from,
.dialog-overlay-leave-to,
.dialog-panel-enter-from,
.dialog-panel-leave-to { opacity: 0; }
.dialog-panel-enter-from,
.dialog-panel-leave-to { transform: scale(0.96); }

@media (prefers-reduced-motion: reduce) {
  .dialog-overlay-enter-active,
  .dialog-overlay-leave-active,
  .dialog-panel-enter-active,
  .dialog-panel-leave-active { transition-duration: 50ms; }
  .dialog-panel-enter-from,
  .dialog-panel-leave-to { transform: none; }
}
</style>
