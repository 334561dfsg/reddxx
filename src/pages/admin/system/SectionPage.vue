<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const title = computed(() => route.meta.title || '模块页面')
const desc = computed(() => route.meta.desc || '')
</script>

<template>
  <section class="space-y-5">
    <header>
      <h1 class="text-[30px] font-semibold text-slate-900">{{ title }}</h1>
      <p v-if="desc" class="mt-2 text-sm text-slate-500">{{ desc }}</p>
    </header>
  </section>
</template>
