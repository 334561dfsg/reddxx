// Simulated server latency for commands that still run against in-page mocks (user decision 2026-11-29: every
// submit shows its loading state until the "server" answers). Same switches as newtrend-website/src/api/transport.js:
//   ?mock-delay=0      no latency      ?mock-delay=1500   fixed 1.5s      (default: 300–800 ms in the browser)
// Node tests run without latency unless configureMockLatency() says otherwise.
const browser = typeof window !== 'undefined' && typeof location !== 'undefined'
const config = {delay: browser ? [300, 800] : 0}

if (browser) {
  const value = new URLSearchParams(location.search).get('mock-delay')
  if (value !== null && Number.isFinite(Number(value)) && Number(value) >= 0) config.delay = Number(value)
}

/** Test/dev hook: {delay: ms | [min, max]}. Returns the previous config for restoring. */
export function configureMockLatency({delay} = {}) {
  const previous = {delay: config.delay}
  if (delay !== undefined) config.delay = delay
  return previous
}

/** Resolves after the simulated round trip; await it before applying a mock command's result. */
export function mockLatency() {
  const ms = Array.isArray(config.delay) ? config.delay[0] + Math.random() * (config.delay[1] - config.delay[0]) : config.delay
  return ms > 0 ? new Promise(resolve => setTimeout(resolve, ms)) : Promise.resolve()
}

/**
 * Runs a submit with its loading flag: sets `loading.value`, waits for the simulated round trip, then runs `fn`.
 * Ignores a second call while one is in flight. For admin pages whose saves are local and synchronous.
 */
export async function withMockSubmit(loading, fn) {
  if (loading.value) return undefined
  loading.value = true
  try {
    await mockLatency()
    return await fn()
  } finally {
    loading.value = false
  }
}
