// Toasts above open dialogs (2026-11-29). An imperative Ant Design Vue message renders its root in <body>, but an
// open native <dialog> (showModal) sits in the browser top layer, so the toast showed blurred under the backdrop.
// Promote each body-level message root to a manual popover and re-show it on every new notice: the most recently
// shown top-layer element paints last, so the toast stays above the dialog without stealing focus or closing on
// Escape. Roots already inside a dialog (FeedbackToast's adapter) are left alone. Without popover support nothing changes.
export function installToastTopLayer(root = typeof document === 'undefined' ? null : document.body) {
  if (!root || typeof MutationObserver === 'undefined' || typeof HTMLElement === 'undefined' || !HTMLElement.prototype.showPopover) return () => {}
  const lift = element => {
    if (element.closest('dialog')) return
    if (!element.hasAttribute('popover')) element.setAttribute('popover', 'manual')
    try {
      if (element.matches(':popover-open')) element.hidePopover()
      element.showPopover()
    } catch { /* detached or unsupported: leave it in the page layer */ }
  }
  const observer = new MutationObserver(records => {
    const roots = new Set()
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue
      const element = node.classList.contains('ant-message') ? node : node.closest('.ant-message') || node.querySelector?.('.ant-message')
      if (element) roots.add(element)
    }
    roots.forEach(lift)
  })
  observer.observe(root, {childList: true, subtree: true})
  return () => observer.disconnect()
}
