<script setup>
// Imported from script (not <style src>): RecordFilter also loads this sheet as a <style src> block, and the Vue
// plugin mixes up a src block shared by two SFCs at different block indexes in production builds.
import '../styles/trade-form-controls.css'
import './trading/order/orderForm.css'
// Order form shell: picks the product panel by `mode` and owns the submit footer. Orders are placed directly on click
// (no confirmation dialog, user decision 2026-11-28); while one is in flight the actions show busy and ignore clicks. Fields live in
// trading/order/*OrderPanel.vue; validation, confirmation and feedback in trading/order/useOrderSubmit.js.
// compact: phone layout. Futures then picks a side first (买入开多 / 卖出开空) and shows one action for it, like
// spot and options; the desktop form keeps both futures actions side by side.
import {ref} from 'vue'
import FeedbackToast from '../platform/FeedbackToast.js'
import Spinner from './ui/Spinner.vue'
import {useOrderDrafts} from '../composables/tradePageState'
import FuturesOrderPanel from './trading/order/FuturesOrderPanel.vue'
import OptionsOrderPanel from './trading/order/OptionsOrderPanel.vue'
import SpotOrderPanel from './trading/order/SpotOrderPanel.vue'
import {useOrderBalances,useOrderSubmit} from './trading/order/useOrderSubmit.js'

const props=defineProps({mode:String,pair:Object,compact:Boolean})
const {futures,options,spot}=useOrderDrafts()
const formRoot=ref(null)
const balances=useOrderBalances(()=>props.pair)
const {errors,notice,busy,clearError,clearNotice,submit:placeOrder}=useOrderSubmit({
 mode:()=>props.mode,
 pair:()=>props.pair,
 balances,
 focusAmount:()=>formRoot.value?.querySelector('input.trade-field')?.focus(),
})
// side: the clicked action, so only that button spins while the order request is in flight.
const side=ref('')
function submit(next){if(!busy.value)side.value=next;return placeOrder(next)}
const spins=value=>busy.value&&side.value===value
const regionLabel={futures:'trade.futuresOrder',options:'trade.optionsOrder'}
</script>

<template>
  <div ref="formRoot" class="trade-order-form" :class="{'spot-order-form':mode==='spot',compact}">
    <div class="form-body" tabindex="0" role="region" :aria-label="$t(regionLabel[mode]||'common.spot')">
      <FuturesOrderPanel
        v-if="mode==='futures'"
        :pair="pair"
        :compact="compact"
        :balances="balances"
        :errors="errors"
        @clear-error="clearError"
        @clear-notice="clearNotice"
      />
      <OptionsOrderPanel
        v-else-if="mode==='options'"
        :balances="balances"
        :errors="errors"
        @clear-error="clearError"
        @clear-notice="clearNotice"
      />
      <SpotOrderPanel
        v-else
        :pair="pair"
        :compact="compact"
        :balances="balances"
        :errors="errors"
        @clear-error="clearError"
        @clear-notice="clearNotice"
      />
    </div>
    <footer class="form-actions">
      <FeedbackToast v-if="notice" type="success" :source="() => notice || ''"/>
      <div :class="{'action-pair':mode==='futures'&&!compact}">
        <button v-if="mode==='futures'&&compact" :aria-busy="busy||undefined" :aria-disabled="busy||undefined" :class="futures.side==='sell'?'sell':'buy'" @click="submit(futures.side||'buy')">
          <Spinner v-if="busy"/>{{ $t(futures.side==='sell'?'trade.sellShort':'trade.buyLong') }}
        </button>
        <button v-else-if="mode==='options'" :aria-busy="busy||undefined" :aria-disabled="busy||undefined" :class="options.side==='buy'?'buy':'sell'" @click="submit(options.side)">
          <Spinner v-if="busy"/>{{ $t(options.side==='buy'?'trade.buyLong':'trade.sellShort') }}
        </button>
        <button v-else-if="mode==='spot'" :aria-busy="busy||undefined" :aria-disabled="busy||undefined" :class="spot.side==='sell'?'sell':'buy'" @click="submit(spot.side||'buy')">
          <Spinner v-if="busy"/>{{ $t(spot.side==='sell'?'trade.sell':'trade.buy') }}
        </button>
        <template v-else>
          <button class="buy" :aria-busy="spins('buy')||undefined" :aria-disabled="busy||undefined" @click="submit('buy')"><Spinner v-if="spins('buy')"/>{{ $t('trade.buyLong') }}</button>
          <button class="sell" :aria-busy="spins('sell')||undefined" :aria-disabled="busy||undefined" @click="submit('sell')"><Spinner v-if="spins('sell')"/>{{ $t('trade.sellShort') }}</button>
        </template>
      </div>
    </footer>
  </div>
</template>

