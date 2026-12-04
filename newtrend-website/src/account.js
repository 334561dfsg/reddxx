import {reactive} from 'vue'
import {removeStorage} from './utils/storage.js'
import {SEED_ACCOUNTS} from './api/authService.js'
// The page starts signed in as the first seed account of the auth mock (user decision 2026-11-29), so the 安全郵箱
// shown on the profile is that account's email; signing in as another account replaces the contacts (signInAs).
const seed=SEED_ACCOUNTS[0]
const contactPhone=({dial,phone})=>phone?`${dial} ${phone}`:''
const defaults={id:seed.id,name:'Demo User',email:seed.email,phone:contactPhone(seed),kyc:'none',advanced:'none',referrer:''}
// Mock profile lives in memory only and resets on reload (no mock business data in browser storage).
// Clear the profile that earlier builds persisted so stale KYC/2FA/device state cannot linger.
removeStorage('nt-account')
/** The demo member's UID, shown in the header menu and the personal centre. */
export const DEMO_UID='10000001'
export const account=reactive(structuredClone(defaults))
/** Applies the signed-in account's id and contacts (from login, register or the demo wallet); an account without an
 * email shows the 安全郵箱 as not bound until one is bound. */
export function signInAs(profile){
 if(!profile?.id)return
 Object.assign(account,{id:profile.id,email:profile.email||'',phone:contactPhone(profile),walletAddress:profile.walletAddress||''})
 if(profile.username)account.name=profile.username
}
export function passwordValid(value){return value.length>=8&&value.length<=30&&/[a-z]/i.test(value)&&/[^a-z]/i.test(value)&&/^[A-Za-z0-9@#$*.]+$/.test(value)}
export function fileError(file,max=10){if(!file)return "account.ui.selectAFile";if(!['image/jpeg','image/png','application/pdf'].includes(file.type))return "account.ui.jpgPngOrPdfOnly";if(file.size>max*1024*1024)return "account.ui.fileIsTooLarge";return ''}
