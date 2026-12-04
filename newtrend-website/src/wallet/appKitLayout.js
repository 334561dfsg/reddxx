// Layout adapter for AppKit's embedded shadow roots. Wallet content and actions stay SDK-owned.
const layouts = {
  'w3m-modal': `
    :host(.appkit-modal){min-width:0}
    :host wui-card{display:flex;flex-direction:column;margin:0!important;max-height:var(--wallet-modal-height);overflow:hidden}
    w3m-header,w3m-footer{flex-shrink:0}
    w3m-router{overflow-y:auto;min-height:0;overscroll-behavior:contain;scrollbar-width:thin}
    @media(prefers-reduced-motion:reduce){*{animation-duration:40ms!important;transition-duration:40ms!important}}
  `,
  'w3m-all-wallets-view': `
    :host{display:flex;flex-direction:column;min-height:0;overflow:hidden}
    :host > wui-flex{flex-shrink:0}
    w3m-all-wallets-list,w3m-all-wallets-search{display:flex;flex-direction:column;min-height:0;overflow:hidden}
  `,
  'w3m-all-wallets-list': `
    :host wui-grid{max-height:min(400px,max(0px,calc(var(--wallet-modal-height) - 144px)));min-height:0;grid-template-columns:repeat(3,minmax(0,1fr));overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
    wui-loading-spinner{grid-column:1 / -1}
  `,
  'w3m-all-wallets-search': `
    :host > wui-flex,:host > wui-loading-spinner{max-height:max(0px,calc(var(--wallet-modal-height) - 144px))}
    :host wui-grid{max-height:min(400px,max(0px,calc(var(--wallet-modal-height) - 144px)));min-height:0;grid-template-columns:repeat(3,minmax(0,1fr));overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
  `,
  'w3m-all-wallets-list-item': `
    :host{min-width:0}
    :host button{width:100%;min-width:0}
    :host button > wui-flex{max-width:100%;min-width:0}
    :host button > wui-flex > wui-text{min-width:0}
  `,
}

export function mountAppKitLayout(element) {
  const roots = new Set(), styles = []
  let stopped = false, queued = false
  const observer = new MutationObserver(() => {
    if (queued || stopped) return
    queued = true
    queueMicrotask(() => { queued = false; if (!stopped) scan(element) })
  })
  function scan(node) {
    if (node.shadowRoot) {
      const root = node.shadowRoot
      if (!roots.has(root)) {
        roots.add(root)
        const css = layouts[node.localName]
        if (css) {
          const style = document.createElement('style')
          style.textContent = css
          root.append(style)
          styles.push(style)
        }
        observer.observe(root, {childList:true,subtree:true})
      }
      for (const child of root.children) scan(child)
    }
    for (const child of node.children) scan(child)
  }
  scan(element)
  return () => { stopped = true; observer.disconnect(); roots.clear(); styles.forEach(style => style.remove()) }
}
