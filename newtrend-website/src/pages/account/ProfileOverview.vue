<script setup>
import {kycStatus} from '../../utils/accountBadge.js'
import {openClearCache} from '../../utils/clearCache.js'
// 個人中心 overview (user decision 2026-11-29: the gmxx.io/personal content and order in the site's card style): a
// header card (avatar, name, UID copy, VIP and KYC chips, 信用分) and two row lists — 偏好設定 / 安全中心 / 身份認證 /
// 資金記錄, then 邀請好友 / 消息通知 / 清除快取. Settings live on the 偏好設定 and 安全中心 pages (with 登出 under
// 偏好設定, as on the reference); 資金記錄 is the asset centre's account change records.
import LineIcon from '../../components/ui/LineIcon.vue'
import {account,DEMO_UID} from '../../account'
import {openModal} from '../../session'
import {path} from '../../data'
import {useRequest} from '../../composables/useRequest.js'
import {getUnreadCount} from '../../api/profile.js'
import {copyText as copy} from './accountForm.js'

const CREDIT = 100
const unread = useRequest(getUnreadCount, {tags: ['notifications']})
const kyc = () => kycStatus(account)
</script>
<template>
<h1 class="pf-title">{{ $t('profile.pageTitle') }}</h1>

<section class="pf-card pf-hero" :aria-label="$t('profile.basicInfo')">
 <span class="pf-avatar" aria-hidden="true"><LineIcon name="user"/></span>
 <div class="pf-identity-text">
  <h2>{{ account.name || $t('common.unnamed') }}</h2>
  <p class="pf-uid">UID {{ DEMO_UID }}<button type="button" :aria-label="$t('profile.center.overview.copyUid')" :title="$t('profile.center.overview.copyUid')" @click="copy(DEMO_UID)"><LineIcon name="copy"/></button></p>
  <div class="pf-chips">
   <button type="button" class="pf-chip vip" aria-haspopup="dialog" @click="openModal('vip','profile.vipLevel')"><LineIcon name="crown" aria-hidden="true"/>{{ $t('profile.center.overview.vip', {tier: 0}) }}</button>
   <RouterLink class="pf-chip" :class="kyc().verified?'ok':'warn'" :to="path('/kyc')">{{ $t(kyc().key) }}</RouterLink>
  </div>
 </div>
 <div class="pf-credit"><span>{{ $t('profile.creditScore') }}</span><strong>{{ CREDIT }}</strong></div>
</section>

<div class="pf-columns">
 <nav class="pf-card pf-list" :aria-label="$t('profile.personalSettings')">
  <RouterLink class="pf-row" :to="path('/preferences')"><LineIcon name="settings"/><span class="pf-row-label">{{ $t('profile.center.nav.preferences') }}</span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
  <RouterLink class="pf-row" :to="path('/security')"><LineIcon name="shield"/><span class="pf-row-label">{{ $t('profile.center.nav.security') }}</span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
  <RouterLink class="pf-row" :to="path('/kyc')"><LineIcon name="id-card"/><span class="pf-row-label">{{ $t('profile.center.nav.identity') }}</span><span class="pf-row-value"><span class="pf-dot" :class="kyc().verified?'ok':'warn'" aria-hidden="true"></span>{{ $t(kyc().key) }}</span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
  <RouterLink class="pf-row" :to="path('/assets/records')"><LineIcon name="file-text"/><span class="pf-row-label">{{ $t('assets.fundRecords') }}</span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
 </nav>
 <nav class="pf-card pf-list" :aria-label="$t('profile.myBusiness')">
  <RouterLink class="pf-row" :to="path('/referrals')"><LineIcon name="user-plus"/><span class="pf-row-label">{{ $t('profile.center.nav.invite') }}</span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
  <RouterLink class="pf-row" :to="path('/notifications')"><LineIcon name="bell"/><span class="pf-row-label">{{ $t('profile.center.nav.notifications') }}</span><span class="pf-row-value"><template v-if="unread.data.value"><span class="pf-dot accent" aria-hidden="true"></span>{{ $t('profile.center.rows.unread', {count: unread.data.value}) }}</template></span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
  <button type="button" class="pf-row" aria-haspopup="dialog" @click="openClearCache"><LineIcon name="eraser"/><span class="pf-row-label">{{ $t('profile.center.nav.clearCache') }}</span><LineIcon name="chevron-right" class="pf-chev"/></button>
 </nav>
</div>
</template>
