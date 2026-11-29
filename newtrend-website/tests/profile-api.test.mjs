import test from 'node:test'
import assert from 'node:assert/strict'
import {createProfileApi} from '../src/api/profileService.js'

const now = () => Date.UTC(2026, 10, 26, 12)

test('notifications: category filter, mark one read idempotently, mark all per category', async () => {
  const api = createProfileApi({now})
  const all = await api.listNotifications()
  assert.equal(all.unread, await api.getUnreadCount())
  const security = await api.listNotifications({category: 'security', pageSize: 50})
  assert.ok(security.items.every(item => item.category === 'security'))
  const unread = all.items.find(item => !item.read)
  await api.markNotificationRead(unread.id)
  await api.markNotificationRead(unread.id)
  assert.equal(await api.getUnreadCount(), all.unread - 1)
  const before = await api.getUnreadCount()
  const {changed} = await api.markAllNotificationsRead({category: 'system'})
  assert.equal(await api.getUnreadCount(), before - changed)
  assert.equal((await api.listNotifications({category: 'system', pageSize: 50})).items.filter(item => !item.read).length, 0)
  await api.markAllNotificationsRead()
  assert.equal(await api.getUnreadCount(), 0)
  assert.equal((await api.markAllNotificationsRead()).changed, 0)
  await assert.rejects(api.markNotificationRead('missing'), {code: 'profile.center.notifications.notFound'})
  await assert.rejects(api.listNotifications({category: 'x'}), {code: 'profile.center.notifications.invalidCategory'})
})

test('preferences validate and persist in memory; invite summary is a snapshot', async () => {
  const api = createProfileApi({now})
  assert.equal((await api.getPreferences()).messageAlert, true)
  assert.equal((await api.updatePreferences({messageAlert: false})).messageAlert, false)
  assert.equal((await api.getPreferences()).messageAlert, false)
  await assert.rejects(api.updatePreferences({messageAlert: 'yes'}), {code: 'profile.center.preferences.saveFailed'})
  const invite = await api.getInviteSummary()
  assert.deepEqual(Object.keys(invite).sort(), ['code', 'invited', 'pending', 'settled'])
})

test('login sessions: current device first and protected; remote sessions end once', async () => {
  const api = createProfileApi({now})
  const list = await api.listSessions({current: {device: 'Mac', browser: 'Chrome', os: 'macOS', osVersion: '10.15.7', kind: 'desktop'}})
  assert.equal(list[0].current, true)
  assert.equal(list[0].device, 'Mac')
  assert.ok(list.slice(1).every(session => !session.current))
  await assert.rejects(api.endSession(list[0].id), {code: 'profile.center.devices.cannotEndCurrent'})
  await api.endSession(list[1].id)
  await assert.rejects(api.endSession(list[1].id), {code: 'profile.center.devices.notFound'})
  assert.equal((await api.listSessions()).length, list.length - 1)
})

test('authenticator: TOTP matches RFC 6238 and binding needs a valid code', async () => {
  const {totp, verifyTotp} = await import('../src/api/totp.js')
  // RFC 6238 SHA-1 vector: secret "12345678901234567890" (base32 GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ), T=59s → 94287082.
  assert.equal(await totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59000), '287082')
  assert.ok(await verifyTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', '287082', 59000 + 30000))
  const api = createProfileApi({now})
  assert.equal((await api.getAuthenticator()).enabled, false)
  await assert.rejects(api.bindAuthenticator({code: '123456'}), {code: 'profile.center.authenticator.expired'})
  const {secret, uri} = await api.createAuthenticatorSecret({account: 'demo@example.com'})
  assert.match(secret, /^[A-Z2-7]{32}$/)
  assert.ok(uri.startsWith('otpauth://totp/NewQuantCapital:demo%40example.com?secret=' + secret))
  await assert.rejects(api.bindAuthenticator({code: '12'}), {code: 'profile.center.authenticator.codeRequired'})
  const wrong = String((Number(await totp(secret, now())) + 1) % 1e6).padStart(6, '0')
  if (wrong !== '123456') await assert.rejects(api.bindAuthenticator({code: wrong}), {code: 'profile.center.authenticator.invalidCode'})
  await api.bindAuthenticator({code: await totp(secret, now())})
  assert.equal((await api.getAuthenticator()).enabled, true)
  await assert.rejects(api.createAuthenticatorSecret(), {code: 'profile.center.authenticator.alreadyBound'})
  await api.unbindAuthenticator({code: '123456'})
  assert.equal((await api.getAuthenticator()).enabled, false)
})
