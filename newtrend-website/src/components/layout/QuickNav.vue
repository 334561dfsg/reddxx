<script setup>
// 快捷菜单 (user decision, 2026-12-01): the same cross-platform entry list as the admin's CrossPlatformFloatNav, so a
// demo can jump between 管理台, 旧前台, this site and 代理系统. They are separate apps on one origin, so every entry
// is a full-page link. A disclosure (button + list of links): Escape or a click outside closes it, focus returns to
// the button. On phones it sits above the tab bar and above a page's floating action bar.
import {onUnmounted, ref, watch} from 'vue'
import {useRoute} from 'vue-router'
import Icon from '../Icon.vue'

const entries = [
  {key: 'admin', label: '管理台', href: '/admin'},
  {key: 'front', label: '前台', href: '/front/home'},
  {key: 'site', label: 'NewQuantCapital', href: '/NewQuantCapital/', current: true},
  {key: 'agent', label: '代理系统', href: '/agent-system/dashboard'},
]
const open = ref(false), root = ref(null), trigger = ref(null)
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

function close(returnFocus) { open.value = false; if (returnFocus) trigger.value?.focus() }
function onPointerDown(event) { if (!root.value?.contains(event.target)) close(false) }
// Escape closes the open menu wherever focus is, unless a dialog above it is open (that layer owns Escape).
function onKeydown(event) {
  if (event.key !== 'Escape' || !open.value || document.querySelector('dialog[open]')) return
  close(root.value?.contains(document.activeElement) || document.activeElement === document.body)
}
watch(open, value => {
  const method = value ? 'addEventListener' : 'removeEventListener'
  document[method]('pointerdown', onPointerDown, true)
  document[method]('keydown', onKeydown)
})
onUnmounted(() => { document.removeEventListener('pointerdown', onPointerDown, true); document.removeEventListener('keydown', onKeydown) })
</script>

<template>
 <div ref="root" class="quick-nav">
  <div v-show="open" id="quick-nav-panel" class="quick-nav-panel">
   <p class="quick-nav-group">平台入口</p>
   <a v-for="entry in entries" :key="entry.key" :href="entry.href" class="quick-nav-row" :class="{current: entry.current}" :aria-current="entry.current ? 'page' : undefined">{{ entry.label }}</a>
  </div>
  <button ref="trigger" type="button" class="quick-nav-trigger" :class="{open}" :aria-expanded="open" aria-controls="quick-nav-panel" @click="open = !open">
   快捷菜单<Icon name="chevron-down"/>
  </button>
 </div>
</template>

<style>
.quick-nav{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:41;display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.quick-nav-trigger{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border:1px solid var(--nt-border-strong);border-radius:16px;background:color-mix(in srgb,#000 82%,transparent);color:var(--nt-text-primary);font-size:12px;font-weight:500;backdrop-filter:blur(12px);box-shadow:0 12px 32px #0008;cursor:pointer}
.quick-nav-trigger .nt-icon{width:14px;height:14px;opacity:.7;transform:rotate(180deg)}
.quick-nav-trigger.open .nt-icon{transform:none}
.quick-nav-trigger:hover,.quick-nav-trigger.open{background:color-mix(in srgb,var(--nt-accent) 14%,#000);color:var(--nt-accent)}
.quick-nav-trigger:focus-visible{outline:none;text-decoration:underline;text-underline-offset:3px;background:color-mix(in srgb,#fff 12%,#000)}
.quick-nav-panel{width:min(17rem,calc(100vw - 32px));max-height:min(70vh,26rem);overflow-y:auto;padding:8px 0;border:1px solid var(--nt-border-strong);border-radius:12px;background:var(--nt-surface-0);box-shadow:0 16px 40px #000a}
.quick-nav-group{margin:0;padding:0 12px 4px;color:var(--nt-text-muted);font-size:10px;font-weight:600;letter-spacing:.04em}
.quick-nav-row{display:block;margin:0 4px;padding:10px 12px;border-radius:8px;color:var(--nt-text-secondary);font-size:14px;text-decoration:none}
.quick-nav-row:hover{background:color-mix(in srgb,#fff 6%,transparent);color:var(--nt-text-primary)}
.quick-nav-row:focus-visible{outline:none;background:color-mix(in srgb,#fff 10%,transparent);color:var(--nt-text-primary);text-decoration:underline;text-underline-offset:3px}
.quick-nav-row.current{background:color-mix(in srgb,var(--nt-accent) 12%,transparent);color:var(--nt-accent)}
@media(pointer:coarse){.quick-nav-trigger,.quick-nav-row{min-height:44px}.quick-nav-row{display:flex;align-items:center}}
/* Phones and tablets: stay above the bottom tab bar; phones also clear a detail page's floating action bar. */
@media(max-width:900px){#site-shell.has-tabbar~.quick-nav{bottom:calc(var(--nt-tabbar-h) + 12px + env(safe-area-inset-bottom))}}
@media(max-width:767px){
 #site-shell:has(.nt-float-action)~.quick-nav{bottom:calc(80px + env(safe-area-inset-bottom))}
 #site-shell:has(.nt-float-bar)~.quick-nav{bottom:calc(132px + env(safe-area-inset-bottom))}
}
@media(forced-colors:active){.quick-nav-trigger:focus-visible,.quick-nav-row:focus-visible{outline:2px solid CanvasText}}
</style>
