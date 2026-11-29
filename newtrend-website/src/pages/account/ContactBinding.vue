<script setup>
import {t} from '../../i18n'
import {message} from 'ant-design-vue'
import {computed,reactive,ref} from 'vue'
import {useRouter} from 'vue-router'
import {account,signInAs} from '../../account'
import {path} from '../../data'
import {checkBindEmail,bindEmail} from '../../api/auth.js'
import {errorKey} from '../../api/transport.js'
import {DEMO_CODE,notifyError,notifySuccess,useCodeCountdown} from './accountForm.js'
// Bind/change the 安全郵箱 or the phone with a demo verification code. Email (user decision 2026-11-29) goes through the
// auth mock: without a bound email the page binds one (no 當前郵箱 field); with one it changes it. The address is
// checked before the code is "sent" (format, same as current, used by another account) and again on submit; success
// returns to 安全中心. The phone binding stays local (no entry links to it now).
const props=defineProps({channel:{type:String,required:true}})
const router=useRouter()
const isEmail=computed(()=>props.channel==='email')
const form=reactive({email:'',phone:'',prefix:'+1',code:''})
const busy=ref(false)
const {sent,count,start}=useCodeCountdown()
const validContact=computed(()=>isEmail.value?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email):/^\d{6,15}$/.test(form.phone))
async function sendCode(){
 if(busy.value)return
 // Checked on click (user decision 2026-11-29: no input-based disabling).
 if(!validContact.value)return notifyError(isEmail.value?'profile.bindEmailPage.invalidEmail':'auth.reset.invalidPhone')
 if(isEmail.value){
  busy.value=true
  try{await checkBindEmail({accountId:account.id,email:form.email})}
  catch(cause){return notifyError(errorKey(cause))}
  finally{busy.value=false}
 }
 start()
}
async function bind(){
 if(busy.value)return
 if(!/^\d{6}$/.test(form.code))return message.error(t('profile.bindEmailPage.codeLengthHint',{length:6}))
 if(!isEmail.value){
  if(form.code!==DEMO_CODE)return notifyError('profile.bindEmailPage.invalidVerificationCode')
  account.phone=form.prefix+' '+form.phone
  notifySuccess('profile.bindPhonePage.bindSuccess');form.code='';sent.value=false;return
 }
 const firstBind=!account.email
 busy.value=true
 try{signInAs(await bindEmail({accountId:account.id,email:form.email,code:form.code}))}
 catch(cause){return notifyError(errorKey(cause))}
 finally{busy.value=false}
 notifySuccess(firstBind?'profile.bindEmailPage.bindSuccess':'profile.bindEmailPage.changeSuccess')
 router.push(path('/security'))
}
</script>
<template><form class="account-form binding-form" @submit.prevent="sent?bind():sendCode()"><label v-if="isEmail&&account.email">{{ $t("profile.bindEmailPage.currentEmailLabel") }}<input :value="account.email" disabled/></label><label>{{ $t(isEmail?"auth.email":"auth.phone") }}<input v-if="isEmail" v-model="form.email" type="email" :placeholder="$t(&quot;auth.enterEmail&quot;)" :disabled="sent"/><div v-else class="phone-input"><select v-model="form.prefix" :aria-label="$t(&quot;auth.countryCode&quot;)" :disabled="sent"><option v-for="p in ['+1','+44','+49','+33','+81','+82','+86','+852','+886','+63']" :key="p" :value="p">{{ $t(p) }}</option></select><input v-model="form.phone" inputmode="tel" :placeholder="$t(&quot;auth.enterPhone&quot;)" :disabled="sent"/></div></label><template v-if="sent"><label>{{ $t("auth.verificationCode") }}<input v-model="form.code" inputmode="numeric" maxlength="6" :placeholder="$t(&quot;profile.bindEmailPage.verificationCodePlaceholder&quot;)" autocomplete="one-time-code"/></label><p class="notice">{{ $t("account.ui.localDemoCode123456") }}</p><button type="button" class="green-link" :disabled="count>0" @click="sendCode">{{ $t(count>0?t('profile.bindEmailPage.resendInSeconds',{count}):t('profile.bindEmailPage.resend')) }}</button><button type="button" class="muted" @click="sent=false">{{ $t("profile.changeFundPasswordShort") }}</button></template><button class="primary-button wide-button" :disabled="busy" :aria-busy="busy||undefined">{{ t('profile.'+(isEmail?'bindEmailPage':'bindPhonePage')+'.'+(sent?((isEmail?account.email:account.phone)?'submitChange':'submitBind'):'sendCode')) }}</button></form></template>
