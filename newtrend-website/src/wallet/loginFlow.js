const pending = new WeakSet()
const error = code => Object.assign(new Error(code), {code: `overlay.walletAuth.${code}`})

// Lifecycle-independent orchestration. Never read balances, send transactions or request approvals.
export async function runWalletLogin({provider, connect, api, origin, signal, onStage = () => {}}) {
  if (pending.has(provider)) throw error('pending')
  pending.add(provider)
  let changed = false
  const markChanged = () => { changed = true }
  const check = () => { if (signal.aborted) throw error('cancelled'); if (changed) throw error('changed') }
  const cleanup = () => { for (const event of ['accountsChanged', 'chainChanged', 'disconnect']) provider.removeListener?.(event, markChanged) }
  signal.addEventListener('abort', cleanup, {once: true})
  try {
    check()
    onStage('connecting')
    await connect()
    check()
    provider.on?.('accountsChanged', markChanged)
    provider.on?.('chainChanged', markChanged)
    provider.on?.('disconnect', markChanged)
    const addresses = await provider.request({method: 'eth_accounts'})
    const address = addresses?.[0]
    const chainId = Number(await provider.request({method: 'eth_chainId'}))
    if (!address) throw error('changed')
    check()
    const challenge = await api.createWalletChallenge({address, chainId, origin})
    check()
    onStage('signing')
    const hex = '0x' + Array.from(new TextEncoder().encode(challenge.message), byte => byte.toString(16).padStart(2, '0')).join('')
    const signature = await provider.request({method: 'personal_sign', params: [hex, address]})
    check()
    // Re-read after signing too: some providers do not emit account/chain events reliably.
    const current = await provider.request({method: 'eth_accounts'})
    const currentChain = Number(await provider.request({method: 'eth_chainId'}))
    if (current?.[0]?.toLowerCase() !== address.toLowerCase() || currentChain !== chainId) throw error('changed')
    check()
    onStage('verifying')
    const profile = await api.verifyWalletLogin({...challenge, address, chainId, origin, signature, signal})
    check()
    const verifiedAccounts = await provider.request({method: 'eth_accounts'})
    const verifiedChain = Number(await provider.request({method: 'eth_chainId'}))
    if (verifiedAccounts?.[0]?.toLowerCase() !== address.toLowerCase() || verifiedChain !== chainId) throw error('changed')
    check()
    return profile
  } finally {
    pending.delete(provider)
    cleanup()
    signal.removeEventListener('abort', cleanup)
  }
}

export function walletErrorKey(cause) {
  if (String(cause?.code || '').startsWith('overlay.walletAuth.')) return cause.code
  if ([4001, 5000].includes(Number(cause?.code))) return 'overlay.walletAuth.rejected'
  if (Number(cause?.code) === -32002) return 'overlay.walletAuth.pending'
  return 'overlay.walletAuth.failed'
}
