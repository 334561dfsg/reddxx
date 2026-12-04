import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {Wallet, getBytes} from 'ethers'
import {createAuthApi} from '../src/api/authService.js'
import {CHALLENGE_TTL} from '../src/api/walletAuthService.js'
import {runWalletLogin} from '../src/wallet/loginFlow.js'

const origin = 'https://example.test'
async function signed(api, wallet, chainId = 1) {
  const challenge = await api.createWalletChallenge({address: wallet.address, chainId, origin})
  return {...challenge, address: wallet.address, chainId, origin, signature: await wallet.signMessage(challenge.message)}
}

test('real signatures map addresses to separate memory accounts and preserve bound contacts', async () => {
  const api = createAuthApi(), a = Wallet.createRandom(), b = Wallet.createRandom()
  const profile = await api.verifyWalletLogin(await signed(api, a))
  assert.equal(profile.walletAddress, a.address)
  await api.bindEmail({accountId: profile.id, email: 'wallet@example.test', code: '123456'})
  assert.equal((await api.verifyWalletLogin(await signed(api, a))).email, 'wallet@example.test')
  assert.notEqual((await api.verifyWalletLogin(await signed(api, b))).id, profile.id)
  assert.notEqual((await api.walletLogin()).id, profile.id)
  const oldChallenge = await signed(api, a)
  await assert.rejects(createAuthApi().verifyWalletLogin(oldChallenge), {code:'overlay.walletAuth.expired'})
})

test('challenges reject replay, concurrent consumption, expiry and mismatched context', async () => {
  let now = Date.now()
  const api = createAuthApi({now: () => now}), wallet = Wallet.createRandom()
  const request = await signed(api, wallet)
  const results = await Promise.allSettled([api.verifyWalletLogin(request), api.verifyWalletLogin(request)])
  assert.equal(results.filter(x => x.status === 'fulfilled').length, 1)
  assert.equal(results.find(x => x.status === 'rejected').reason.code, 'overlay.walletAuth.expired')
  const expired = await signed(api, wallet)
  now += CHALLENGE_TTL
  await assert.rejects(api.verifyWalletLogin(expired), {code: 'overlay.walletAuth.expired'})
  for (const mutation of [{origin:'https://other.test'}, {chainId:56}, {message:'other'}, {address:Wallet.createRandom().address}, {signature:'0xdead'}]) {
    await assert.rejects(api.verifyWalletLogin({...await signed(api, wallet), ...mutation}), {code:'overlay.walletAuth.invalidSignature'})
  }
  await assert.rejects(api.createWalletChallenge({address:wallet.address, origin, chainId:999}), {code:'overlay.walletAuth.unsupportedChain'})
})

function providerFor(wallet) {
  const provider = new EventEmitter()
  provider.calls = []
  provider.request = async ({method, params}) => {
    provider.calls.push(method)
    if (method === 'eth_accounts' || method === 'eth_requestAccounts') return [wallet.address]
    if (method === 'eth_chainId') return '0x1'
    if (method === 'personal_sign') return wallet.signMessage(getBytes(params[0]))
    throw Error(`unexpected wallet method: ${method}`)
  }
  return provider
}
function flow(provider, extra = {}) {
  return {provider, connect:()=>provider.request({method:'eth_requestAccounts'}), api:createAuthApi(), origin, signal:new AbortController().signal, ...extra}
}

test('connection uses only account, chain and personal-sign requests; listeners are released', async () => {
  const wallet=Wallet.createRandom(), provider=providerFor(wallet), stages=[]
  const profile=await runWalletLogin(flow(provider,{onStage:stage=>stages.push(stage)}))
  assert.equal(profile.walletAddress,wallet.address)
  assert.deepEqual(stages,['connecting','signing','verifying'])
  assert.deepEqual([...new Set(provider.calls)], ['eth_requestAccounts','eth_accounts','eth_chainId','personal_sign'])
  assert.equal(provider.eventNames().length,0)
})

test('rejecting signature never verifies or logs in', async () => {
  const provider=providerFor(Wallet.createRandom()), request=provider.request
  provider.request=args=>args.method==='personal_sign'?Promise.reject({code:4001}):request(args)
  const api=createAuthApi(); api.verifyWalletLogin=()=>assert.fail('must not verify')
  await assert.rejects(runWalletLogin(flow(provider,{api})), {code:4001})
  assert.equal(provider.eventNames().length,0)
})

test('closing during signature discards late results, clears listeners and prevents overlapping requests', async () => {
  const provider=providerFor(Wallet.createRandom()), request=provider.request, controller=new AbortController()
  let resolveSignature, signing
  const started=new Promise(resolve=>{signing=resolve})
  provider.request=args=>args.method==='personal_sign'?new Promise(resolve=>{resolveSignature=resolve;signing()}):request(args)
  const api=createAuthApi();api.verifyWalletLogin=()=>assert.fail('must not verify')
  const running=runWalletLogin(flow(provider,{api,signal:controller.signal}))
  await started
  await assert.rejects(runWalletLogin(flow(provider)),{code:'overlay.walletAuth.pending'})
  controller.abort()
  assert.equal(provider.eventNames().length,0)
  resolveSignature('0x00')
  await assert.rejects(running,{code:'overlay.walletAuth.cancelled'})
})

test('account, chain and disconnect events during signing invalidate the attempt', async () => {
  for(const event of ['accountsChanged','chainChanged','disconnect']) {
    const provider=providerFor(Wallet.createRandom()), request=provider.request
    provider.request=async args=>{const result=await request(args);if(args.method==='personal_sign')provider.emit(event);return result}
    await assert.rejects(runWalletLogin(flow(provider)),{code:'overlay.walletAuth.changed'})
    assert.equal(provider.eventNames().length,0)
  }
})

test('silent account changes after signing are also rejected', async () => {
  const provider=providerFor(Wallet.createRandom()), request=provider.request
  let signed=false
  provider.request=async args=>{if(args.method==='eth_accounts'&&signed)return [Wallet.createRandom().address];const result=await request(args);if(args.method==='personal_sign')signed=true;return result}
  await assert.rejects(runWalletLogin(flow(provider)),{code:'overlay.walletAuth.changed'})
})

test('cancellation while mock verification is awaiting crypto cannot create an account', async () => {
  const api=createAuthApi(), wallet=Wallet.createRandom(), request=await signed(api,wallet), controller=new AbortController()
  controller.abort()
  await assert.rejects(api.verifyWalletLogin({...request,signal:controller.signal}),{code:'overlay.walletAuth.cancelled'})
})


test('an AppKit-connected provider signs through our own API without reconnecting or Reown auth', async () => {
  const wallet=Wallet.createRandom(), provider=providerFor(wallet)
  const profile=await runWalletLogin(flow(provider,{connect:async()=>{}}))
  assert.equal(profile.walletAddress,wallet.address)
  assert.equal(provider.calls.includes('eth_requestAccounts'),false)
  assert.equal(provider.calls.filter(method=>method==='personal_sign').length,1)
  assert.equal(provider.calls.some(method=>/authenticate|sendTransaction|signTransaction/.test(method)),false)
})

test('a silent account change during verification cannot complete login', async () => {
  const wallet=Wallet.createRandom(), provider=providerFor(wallet), request=provider.request
  const api=createAuthApi(), verify=api.verifyWalletLogin
  let changed=false
  api.verifyWalletLogin=async input=>{const profile=await verify(input);changed=true;return profile}
  provider.request=input=>input.method==='eth_accounts'&&changed?[Wallet.createRandom().address]:request(input)
  await assert.rejects(runWalletLogin(flow(provider,{api,connect:async()=>{}})),{code:'overlay.walletAuth.changed'})
})
