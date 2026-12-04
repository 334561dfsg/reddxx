import {ApiError, mockCall} from './transport.js'

export const WALLET_CHAINS = [1, 56, 137, 42161, 10, 8453]
export const CHALLENGE_TTL = 5 * 60 * 1000
const fail = key => { throw new ApiError(`overlay.walletAuth.${key}`) }

// Prototype verification only: challenges, signatures and accounts never leave page memory.
// Production must issue/verify these challenges on a server and establish an authenticated session.
export function createWalletAuth({findOrCreate, now = Date.now}) {
  const challenges = new Map()
  const createWalletChallenge = request => mockCall('auth', async () => {
    const {getAddress} = await import('ethers')
    let address, origin
    try { address = getAddress(request.address); origin = new URL(request.origin) } catch { fail('invalidSignature') }
    if (!['https:', 'http:'].includes(origin.protocol) || origin.origin !== request.origin) fail('invalidSignature')
    if (!WALLET_CHAINS.includes(request.chainId)) fail('unsupportedChain')
    for (const [id, entry] of challenges) if (entry.expiresAt <= now()) challenges.delete(id)
    const nonce = crypto.randomUUID().replaceAll('-', '')
    const issuedAt = now(), expiresAt = issuedAt + CHALLENGE_TTL
    const message = `${origin.host} wants you to sign in with your Ethereum account:\n${address}\n\nSign in to a NewQuantCapital local demo account. No transaction or token approval.\n\nURI: ${origin.origin}\nVersion: 1\nChain ID: ${request.chainId}\nNonce: ${nonce}\nIssued At: ${new Date(issuedAt).toISOString()}\nExpiration Time: ${new Date(expiresAt).toISOString()}`
    challenges.set(nonce, {address, chainId: request.chainId, origin: origin.origin, message, expiresAt})
    return {id: nonce, message, issuedAt:new Date(issuedAt).toISOString(), expirationTime:new Date(expiresAt).toISOString()}
  })
  const verifyWalletLogin = request => mockCall('auth', async () => {
    const entry = challenges.get(request.id)
    if (!entry || entry.expiresAt <= now()) { challenges.delete(request.id); fail('expired') }
    // Consume before awaiting crypto, including invalid attempts: duplicate submissions cannot race.
    challenges.delete(request.id)
    if (request.signal?.aborted) fail('cancelled')
    if (entry.origin !== request.origin || entry.chainId !== request.chainId || entry.message !== request.message) fail('invalidSignature')
    const {verifyMessage, getAddress} = await import('ethers')
    try {
      if (getAddress(request.address) !== entry.address || verifyMessage(entry.message, request.signature) !== entry.address) fail('invalidSignature')
    } catch { fail('invalidSignature') }
    if (request.signal?.aborted) fail('cancelled')
    if (entry.expiresAt <= now()) fail('expired')
    return findOrCreate(entry.address)
  })
  return {createWalletChallenge, verifyWalletLogin}
}
