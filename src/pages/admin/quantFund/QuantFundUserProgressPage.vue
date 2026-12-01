<script setup>
// AI 金融 → 用户专属进度 (user decision, 2026-12-01). The entries live on each product (restrictions) and change
// one at a time through the setUserProgress / removeUserProgress commands; see QuantFundUserProgressPanel.
import PageShell from '../earn/EarnPageShell.vue'
import QuantFundUserProgressPanel from './QuantFundUserProgressPanel.vue'
</script>
<template>
 <PageShell>
  <QuantFundUserProgressPanel/>
 </PageShell>
</template>
