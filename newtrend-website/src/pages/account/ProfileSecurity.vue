<script setup>
// 安全中心 (/security, user decision 2026-11-29, after gmxx.io/personal?type=security): 登入密碼 card (修改密碼 /
// 裝置管理) and the 驗證方式 section: the Google Authenticator card and the 安全郵箱 row (binding page; no phone
// binding, user decision 2026-11-29). Every action opens its existing dialog or page. The 資金密碼 card is off
// for now (user decision 2026-11-29); its dialog and store stay for later.
import LineIcon from '../../components/ui/LineIcon.vue'
import Skeleton from '../../components/ui/Skeleton.vue'
import {account} from '../../account'
import {openModal} from '../../session'
import {path} from '../../data'
import {useRequest} from '../../composables/useRequest.js'
import {getAuthenticator} from '../../api/profile.js'

const mfa = useRequest(getAuthenticator, {tags: ['authenticator']})

const openPassword = () => openModal('change-password', 'profile.changePassword.title')
const openDevices = () => openModal('devices', 'profile.center.devices.title')
const openMfa = () => openModal('authenticator', mfa.data.value?.enabled ? 'profile.center.authenticator.unbindTitle' : 'profile.center.authenticator.title', {mode: mfa.data.value?.enabled ? 'unbind' : 'bind'})
</script>
<template>
<h1 class="pf-title">{{ $t('profile.center.security.title') }}</h1>

<section class="pf-card pf-sec" aria-labelledby="pf-sec-password">
 <div class="pf-sec-head"><span class="pf-sec-icon" aria-hidden="true"><LineIcon name="key"/></span><div><h2 id="pf-sec-password">{{ $t('profile.center.security.loginPassword') }}</h2><p>{{ $t('profile.center.security.loginPasswordHint') }}</p></div></div>
 <div class="pf-sec-actions"><button type="button" class="pf-btn primary" aria-haspopup="dialog" @click="openPassword">{{ $t('profile.center.security.changePassword') }}</button><button type="button" class="pf-btn" aria-haspopup="dialog" @click="openDevices">{{ $t('profile.center.devices.button') }}</button></div>
</section>

<h2 class="pf-section-title">{{ $t('profile.center.authenticator.section') }}</h2>
<section class="pf-card pf-sec" aria-labelledby="pf-sec-mfa">
 <div class="pf-sec-head"><span class="pf-sec-icon" aria-hidden="true"><LineIcon name="lock"/></span><div><h2 id="pf-sec-mfa">{{ $t('profile.center.authenticator.name') }}</h2><p v-if="mfa.data.value">{{ $t(mfa.data.value.enabled?'profile.center.authenticator.onHint':'profile.center.authenticator.offHint') }}</p></div></div>
 <div class="pf-sec-actions">
  <template v-if="mfa.data.value"><span class="pf-status" :class="mfa.data.value.enabled?'ok':'warn'">{{ $t(mfa.data.value.enabled?'profile.center.authenticator.on':'profile.center.authenticator.off') }}</span><button type="button" class="pf-btn" aria-haspopup="dialog" @click="openMfa">{{ $t(mfa.data.value.enabled?'profile.center.authenticator.unbind':'profile.center.authenticator.bind') }}</button></template>
  <Skeleton v-else inline width="160px"/>
 </div>
</section>

<section class="pf-card pf-list">
 <RouterLink class="pf-row" :to="path('/bind-email')"><LineIcon name="mail"/><span class="pf-row-label">{{ $t('profile.center.security.securityEmail') }}</span><span class="pf-row-value"><template v-if="account.email">{{ account.email }}</template><template v-else><span class="pf-dot warn" aria-hidden="true"></span>{{ $t('profile.center.security.notBound') }}</template></span><LineIcon name="chevron-right" class="pf-chev"/></RouterLink>
</section>
</template>
