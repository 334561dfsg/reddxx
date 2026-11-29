import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

// User decision 2026-11-29: admin buttons are not disabled because input is empty, invalid or unchanged; the click
// handler reports the problem by Ant Design Vue message. Disabling stays for busy/closing and business or data states
// (nothing to cancel, sort at the edge, attachment limit, nothing to collect…).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src')
const walk = dir => fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
  const full = path.join(dir, entry.name)
  return entry.isDirectory() ? walk(full) : entry.name.endsWith('.vue') ? [full] : []
})
// The legacy front-end (pages|components/front) is out of scope; unreferenced legacy lending pages (no route imports them) are left as they are.
const LEGACY = ['pages/admin/lending/LendingOrderPage.vue', 'pages/admin/lending/LendingRepaymentPage.vue', 'pages/admin/lending/LendingCreditPolicyPage.vue']

test('admin buttons report invalid or unchanged input by toast instead of being disabled', () => {
  const offenders = walk(root)
    .map(file => path.relative(root, file))
    .filter(file => !/^(pages|components)\/front\//.test(file) && !LEGACY.includes(file))
    .flatMap(file => [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/:disabled="([^"]*)"/g)]
      .filter(match => /isFormValid|isContractValid|isComplete|canConfirm|canReply|canSubmit|\.trim\(\)|!dirty|selectedMissingDocs/.test(match[1]))
      .map(match => `${file}: ${match[1]}`))
  assert.deepEqual(offenders, [])
})
