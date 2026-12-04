export function memoryStorage() {
  const values=new Map()
  return {async getKeys(){return [...values.keys()]},async getEntries(){return [...values.entries()]},async getItem(key){return values.get(key)},async setItem(key,value){values.set(key,value)},async removeItem(key){values.delete(key)}}
}
let loading
export function getAppKit() {
  const projectId=import.meta.env.VITE_WALLETCONNECT_PROJECT_ID
  if (!/^[a-f0-9]{32}$/i.test(projectId||'')) return Promise.reject(Object.assign(new Error('Missing Reown Project ID'),{code:'overlay.walletAuth.notConfigured'}))
  if (!loading) loading=(async()=>{
    const [{createAppKit},{EthersAdapter},networks,{default:UniversalProvider}]=await Promise.all([
      import('@reown/appkit'),import('@reown/appkit-adapter-ethers'),import('@reown/appkit/networks'),import('@walletconnect/universal-provider'),
    ])
    const metadata={name:'NewQuantCapital',description:'Wallet sign-in to a local demo account',url:location.origin,icons:[]}
    const universalProvider=await UniversalProvider.init({projectId,metadata,storage:memoryStorage(),telemetryEnabled:false})
    const kit=createAppKit({
      projectId,metadata,adapters:[new EthersAdapter()],universalProvider,
      networks:[networks.mainnet,networks.bsc,networks.polygon,networks.arbitrum,networks.optimism,networks.base],
      enableEmbedded:true,enableReconnect:false,themeMode:'dark',allWallets:'SHOW',
      defaultAccountTypes:{eip155:'eoa'},
      features:{analytics:false,email:false,socials:false,swaps:false,onramp:false,send:false,receive:false,history:false},
      universalProviderConfigOverride:{methods:{eip155:['personal_sign']},events:{eip155:['accountsChanged','chainChanged']}},
    })
    // AppKit connects only. Authentication is owned by our Mock API, not Reown SIWX.
    return {kit}
  })().catch(error=>{if(import.meta.env.DEV)console.error('[wallet] AppKit initialization failed',error);loading=undefined;throw error})
  return loading
}
