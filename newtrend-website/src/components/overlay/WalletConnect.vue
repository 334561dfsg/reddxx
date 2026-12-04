<script setup>
import {shallowRef,onMounted,onUnmounted,watch,nextTick} from 'vue'
import {message} from 'ant-design-vue'
import {getAppKit} from '../../wallet/appKit.js'
import {mountAppKitLayout} from '../../wallet/appKitLayout.js'
import {walletErrorKey,runWalletLogin} from '../../wallet/loginFlow.js'
import * as api from '../../api/auth.js'
import {login} from '../../session'
import {signInAs} from '../../account'
import {t} from '../../i18n'
import Spinner from '../ui/Spinner.vue'
const props=defineProps({closing:Boolean,onSuccess:Function})
const emit=defineEmits(['close','state'])
const host=shallowRef(null),error=shallowRef(''),loading=shallowRef(false),stage=shallowRef('')
let bridge,unsubscribeAccount,element,releaseLayout,controller,disposed=false,authenticating=false
function stop() {
  if(!controller||controller.signal.aborted)return
  controller.abort();unsubscribeAccount?.();unsubscribeAccount=undefined
  void bridge?.kit.close()
  if(bridge)bridge.cleanup=bridge.kit.disconnect().catch(()=>{})
}
watch(()=>props.closing,value=>{if(value)stop()})
onUnmounted(()=>{disposed=true;stop();releaseLayout?.();element?.remove()})
async function start() {
  if(loading.value||props.closing||disposed)return
  loading.value=true;error.value='';stage.value='';authenticating=false
  releaseLayout?.();releaseLayout=undefined
  element?.remove();element=undefined
  emit('state',{sdkReady:false})
  controller=new AbortController()
  const signal=controller.signal
  try {
    bridge=await getAppKit()
    await bridge.cleanup
    if(signal.aborted||disposed)return
    async function authenticate(account) {
      if(!account?.isConnected||!account.address||authenticating||signal.aborted)return
      authenticating=true
      loading.value=false
      stage.value='connecting'
      emit('state',{sdkReady:false})
      releaseLayout?.();releaseLayout=undefined
      element?.remove();element=undefined
      try {
        await bridge.kit.close()
        await nextTick()
        if(signal.aborted||disposed)return
        host.value?.querySelector('[role="status"]')?.focus()
        const provider=bridge.kit.getWalletProvider()
        if(!provider)throw new Error('Wallet provider unavailable')
        const profile=await runWalletLogin({provider,connect:async()=>{},api,origin:location.origin,signal,onStage:value=>{stage.value=value}})
        if(signal.aborted||disposed)return
        stop()
        signInAs(profile);login()
        emit('close',()=>{message.success(t('overlay.walletAuth.success'));props.onSuccess?.()})
      } catch(cause) {
        if(!signal.aborted&&!disposed){
          error.value=walletErrorKey(cause);stage.value='';stop()
          await nextTick();host.value?.querySelector('button')?.focus()
        }
      }
    }
    unsubscribeAccount=bridge.kit.subscribeAccount(account=>{void authenticate(account)},'eip155')
    await bridge.kit.open({view:'Connect'})
    await customElements.whenDefined('w3m-modal')
    if(signal.aborted||disposed||authenticating)return
    element=document.createElement('w3m-modal')
    element.classList.add('appkit-modal')
    element.tabIndex=-1
    // Embedded AppKit close resets its router without publishing open:false.
    // Route intentional close/Escape through the single native overlay owner instead.
    const closePicker=event=>{
      const closeClick=event.type==='click'&&event.composedPath().some(node=>node.getAttribute?.('data-testid')==='w3m-header-close')
      if(!closeClick&&!(event.type==='keydown'&&event.key==='Escape'))return
      event.preventDefault();event.stopImmediatePropagation()
      if(signal.aborted||props.closing||authenticating)return
      stop();emit('close')
    }
    element.addEventListener('click',closePicker,{capture:true,signal})
    element.addEventListener('keydown',closePicker,{capture:true,signal})
    host.value.append(element)
    await element.updateComplete
    if(signal.aborted||disposed||authenticating)return
    releaseLayout=mountAppKitLayout(element)
    emit('state',{sdkReady:true})
    await nextTick()
    element.focus()
  } catch(cause) {
    if(!signal.aborted&&!disposed){error.value=walletErrorKey(cause);element?.remove();emit('state',{sdkReady:false});stop();await nextTick();if(!props.closing)host.value?.querySelector('button')?.focus()}
  } finally {loading.value=false}
}
onMounted(start)
</script>
<template>
 <div ref="host" class="official-wallet-host">
  <p v-if="loading" role="status" class="official-wallet-status"><Spinner/> {{ t('overlay.walletAuth.loadingPicker') }}</p>
  <p v-if="stage" role="status" tabindex="-1" class="official-wallet-status"><Spinner/> {{ t('overlay.walletAuth.'+stage) }}</p>
  <p v-if="stage" class="official-wallet-status">{{ t('overlay.walletAuth.notice') }}</p>
  <div v-if="error" class="official-wallet-status">
   <p role="alert">{{ t(error) }}</p>
   <button class="secondary-button wide-button" type="button" :disabled="loading||closing" @click="start">{{ t('overlay.walletAuth.retryPicker') }}</button>
  </div>
 </div>
</template>
<style scoped>
.official-wallet-host{min-width:0}
.official-wallet-status{padding:16px;line-height:1.6}
.official-wallet-status button{margin-top:16px}
</style>
