<script setup>
// 偏好設定 (/preferences, user decision 2026-11-29, after gmxx.io/personal?type=set): 客服消息提醒 switch, 語言
// (opens the shared picker dialog) and 版本號, then 登出 with a confirmation.
import {computed} from 'vue'
import {useRouter} from 'vue-router'
import {message} from 'ant-design-vue'
import LineIcon from '../../components/ui/LineIcon.vue'
import Skeleton from '../../components/ui/Skeleton.vue'
import Spinner from '../../components/ui/Spinner.vue'
import {openModal,logout} from '../../session'
import {path} from '../../data'
import {locale,languages,t} from '../../i18n'
import {useMutation,useRequest} from '../../composables/useRequest.js'
import {getPreferences,profileErrorKey,updatePreferences} from '../../api/profile.js'

const VERSION = '1.0.0'
const router = useRouter()
const prefs = useRequest(getPreferences, {tags: ['preferences']})
const saving = useMutation(updatePreferences)
const currentLanguage = computed(() => languages.find(([code]) => code === locale.value)?.[1] || locale.value)
const openLanguage = () => openModal('language', 'profile.center.preferences.selectLanguage')
async function toggleAlert() {
  if (!prefs.data.value || saving.pending.value) return
  try { prefs.data.value = await saving.run({messageAlert: !prefs.data.value.messageAlert}); message.success(t('profile.center.preferences.saved')) }
  catch (cause) { message.error(t(profileErrorKey(cause) === 'profile.center.loadFailed' ? 'profile.center.preferences.saveFailed' : profileErrorKey(cause))) }
}
function signOut() {
  openModal('account-confirm', 'profile.logoutConfirmTitle', {description: 'profile.logoutConfirmDescription', onConfirm: () => { logout(); router.push(path('/login')) }})
}
</script>
<template>
<h1 class="pf-title">{{ $t('profile.center.preferences.title') }}</h1>
<section class="pf-card pf-list">
 <div class="pf-row static"><LineIcon name="message-circle"/><span id="pf-alert" class="pf-row-label">{{ $t('profile.center.preferences.messageAlert') }}</span><button v-if="prefs.data.value" type="button" role="switch" class="pf-switch" :aria-checked="prefs.data.value.messageAlert" aria-labelledby="pf-alert" :aria-busy="saving.pending.value||undefined" :disabled="saving.pending.value" @click="toggleAlert"><span><Spinner v-if="saving.pending.value"/></span></button><Skeleton v-else width="40px" height="22px" class="pf-switch-skeleton"/></div>
 <button type="button" class="pf-row" aria-haspopup="dialog" @click="openLanguage"><LineIcon name="globe"/><span class="pf-row-label">{{ $t('profile.center.preferences.language') }}</span><span class="pf-row-value">{{ currentLanguage }}</span><LineIcon name="chevron-right" class="pf-chev"/></button>
 <div class="pf-row static"><LineIcon name="info"/><span class="pf-row-label">{{ $t('profile.center.preferences.version') }}</span><span class="pf-row-value">{{ VERSION }}</span></div>
</section>
<button type="button" class="pf-logout" @click="signOut"><LineIcon name="log-out"/>{{ $t('profile.logout') }}</button>
</template>
