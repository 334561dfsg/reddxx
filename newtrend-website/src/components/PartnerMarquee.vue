<script setup>
import { shallowRef, onMounted, onUnmounted } from 'vue'
import { partners, asset } from '../data'
const reduced = shallowRef(false)
let preference
function updatePreference() { reduced.value = preference.matches }
onMounted(() => { preference = matchMedia('(prefers-reduced-motion: reduce)'); updatePreference(); preference.addEventListener('change', updatePreference) })
onUnmounted(() => preference?.removeEventListener('change', updatePreference))
</script>
<template>
  <div class="partner-marquee" :class="{reduced}">
    <div class="partner-window" tabindex="0" :aria-label="$t('home.partners.title')">
      <div class="partner-track">
        <div class="partner-group"><a v-for="partner in partners" :key="partner.logo" class="partner-card" :href="partner.url" target="_blank" rel="noopener noreferrer"><img :src="asset(partner.logo)" :alt="partner.name" height="32"/></a></div>
        <div class="partner-group partner-copy" aria-hidden="true"><a v-for="partner in partners" :key="partner.logo" class="partner-card" :href="partner.url" target="_blank" rel="noopener noreferrer" tabindex="-1"><img :src="asset(partner.logo)" alt="" height="32"/></a></div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.partner-window{overflow:hidden;padding:16px 0;mask-image:linear-gradient(to right,transparent,#000 24px,#000 calc(100% - 24px),transparent)}
.partner-track{display:flex;width:max-content;animation:partners-scroll 52s linear infinite}
.partner-group{display:flex;align-items:center;gap:24px;padding-right:24px;flex-shrink:0}
.partner-card{display:flex;align-items:center;justify-content:center;flex-shrink:0;padding:10px 12px;border:1px solid var(--nt-border);border-radius:14px;background:#fff}
.partner-card img{display:block;width:auto;height:32px;max-width:none;object-fit:contain}
.partner-window:hover .partner-track,.partner-window:focus-within .partner-track{animation-play-state:paused}
.reduced .partner-track{animation:none;width:auto}.reduced .partner-group{flex-wrap:wrap;justify-content:center;padding:0 24px}.reduced .partner-copy{display:none}
@keyframes partners-scroll{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.partner-track{animation:none;width:auto}.partner-group{flex-wrap:wrap;justify-content:center;padding:0 24px}.partner-copy{display:none}}
</style>
