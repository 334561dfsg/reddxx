<script setup>
// Personal centre shell (user decision 2026-11-29: the gmxx.io/personal content and order in the site's card style):
// /profile is the overview (ProfileOverview: header card + two row lists); 偏好設定, 安全中心, 身份認證, 邀請好友 and
// 消息通知 are standalone pages with a 個人中心 back link; the email/phone binding pages and the old /change-password
// link go back to 安全中心. 資金記錄 is the asset centre's /assets/records; 幫助中心 is its own channel.
// Sub-pages own their drafts and are remounted per route (key). Data is local in-memory mock (src/api/profile.js).
import {computed} from 'vue'
import {useRoute} from 'vue-router'
import BackLink from '../components/ui/BackLink.vue'
import {account} from '../account'
import {path} from '../data'
import {t} from '../i18n'
import ProfileOverview from './account/ProfileOverview.vue'
import PasswordForm from './account/PasswordForm.vue'
import ContactBinding from './account/ContactBinding.vue'
import Kyc from './account/Kyc.vue'
import ProfilePreferences from './account/ProfilePreferences.vue'
import ProfileSecurity from './account/ProfileSecurity.vue'
import Referrals from './account/Referrals.vue'
import Notifications from './account/Notifications.vue'
import './account/account.css'

const route = useRoute(), page = computed(() => route.params.account), id = computed(() => route.params.id || '')
const views = {
  profile: [ProfileOverview],
  'change-password': [PasswordForm], 'bind-email': [ContactBinding, {channel: 'email'}], 'bind-phone': [ContactBinding, {channel: 'phone'}],
  preferences: [ProfilePreferences], security: [ProfileSecurity], kyc: [Kyc], referrals: [Referrals], notifications: [Notifications],
}
const view = computed(() => {
  const [component, props = {}] = views[page.value] || views.profile
  return {component, props: page.value === 'kyc' ? {...props, id: id.value} : props}
})
// Form pages have no heading of their own.
const formTitle = computed(() => {
  const p = page.value
  if (p === 'change-password') return t('profile.changePassword.title')
  if (p === 'bind-email') return t('profile.bindEmailPage.' + (account.email ? 'titleChange' : 'titleBind'))
  if (p === 'bind-phone') return t('profile.bindPhonePage.' + (account.phone ? 'titleChange' : 'titleBind'))
  return ''
})
// Secondary pages get BackLink: the in-page link on desktop, an app top bar with the page title on phones.
const PAGE_TITLES = {preferences: 'profile.center.preferences.title', security: 'profile.center.security.title', kyc: 'profile.center.identity.title', referrals: 'profile.center.invite.title', notifications: 'profile.center.notifications.title'}
const pageTitle = computed(() => formTitle.value || (PAGE_TITLES[page.value] ? t(PAGE_TITLES[page.value]) : ''))
const narrow = computed(() => ['change-password', 'bind-email', 'bind-phone', 'preferences', 'security'].includes(page.value))
// Binding and password forms belong to 安全中心; every other page goes back to 個人中心.
const fromSecurity = computed(() => ['change-password', 'bind-email', 'bind-phone'].includes(page.value))
</script>
<template>
<div class="pc-shell" :class="['account-'+page,{'pc-overview':['profile','preferences','security'].includes(page),'pc-narrow':narrow}]">
 <div class="pc-main">
  <BackLink v-if="page!=='profile'" class="pc-back" :to="path(fromSecurity?'/security':'/profile')" :title="pageTitle">{{ $t(fromSecurity?'profile.center.security.back':'profile.center.rows.backToProfile') }}</BackLink>
  <h1 v-if="formTitle" class="pc-title">{{ formTitle }}</h1>
  <component :is="view.component" v-bind="view.props" :key="page+'|'+id"/>
 </div>
</div>
</template>
