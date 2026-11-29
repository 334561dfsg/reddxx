<script setup>
// 申購條件 of an AI 金融 product (user decision 2026-11-29), as Earn's EarnConditions: minimum verification and VIP
// level (both must be met), the explicitly simulated current levels, and a link for each unmet condition.
import {computed} from 'vue'
import {eligibilityFailures} from '../../platform/lendingRules.js'
import {quantFundMockProfile} from '../../utils/quantFund'
import {path} from '../../data'
import Icon from '../Icon.vue'
const props=defineProps({product:{type:Object,required:true},compact:Boolean})
defineEmits(['navigate'])
const failures=computed(()=>eligibilityFailures(props.product,quantFundMockProfile))
const verification=computed(()=>!props.product.minVerificationLevel||props.product.minVerificationLevel==='none'?'lending.unrestricted':'lending.levels.'+props.product.minVerificationLevel)
</script>
<template>
<section class="qf-conditions" :class="compact?'qf-conditions-compact':'qf-panel'" aria-labelledby="qf-conditions-title">
 <h2 id="qf-conditions-title" class="qf-panel-title"><Icon name="shield"/>{{ $t('aiQuant.quantFund.conditions.title') }}</h2>
 <dl class="qf-conditions-list">
  <div><dt>{{ $t('aiQuant.quantFund.conditions.verification') }}</dt><dd>{{ $t(verification) }}</dd></div>
  <div><dt>{{ $t('aiQuant.quantFund.conditions.vip') }}</dt><dd>{{ product.minVipLevel?'VIP '+product.minVipLevel:$t('lending.unrestricted') }}</dd></div>
  <div><dt>{{ $t('aiQuant.quantFund.conditions.current') }}</dt><dd>{{ $t('lending.levels.'+quantFundMockProfile.verificationLevel) }} · VIP {{ quantFundMockProfile.vipLevel }}</dd></div>
 </dl>
 <p v-for="reason in failures" :key="reason" class="qf-conditions-unmet"><span>{{ $t(reason==='verificationRequired'?'aiQuant.quantFund.subscribe.errorVerificationRequired':'aiQuant.quantFund.subscribe.errorVipRequired') }}</span><RouterLink class="qf-inline-link" :to="path(reason==='verificationRequired'?'/kyc':'/profile')" @click="$emit('navigate')">{{ $t(reason==='verificationRequired'?'lending.goVerify':'lending.goVip') }}</RouterLink></p>
</section>
</template>
