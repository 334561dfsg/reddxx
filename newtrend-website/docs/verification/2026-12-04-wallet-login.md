# Wallet login verification — 2026-12-04

Scope: real EVM wallet connection and personal-message signatures; in-memory Mock auth accounts. No production backend, implicit account binding, token approvals, transactions or live funds. The global prototype's seeded/mode-based business records are not per-wallet production data isolation.

## Automated checks

- `npm run lint`: passed.
- `npm run check:locales`: passed; six locales, 3654 keys each.
- `npm test`: 191 tests passed, including eight new wallet authentication/flow tests.
- `npm run build`: passed and generated the existing Sites build outputs. Vite still reports large chunks and existing font/legal-import warnings; no build errors.
- `git diff --check`: passed.
- Signature tests use generated disposable ethers wallets and actual EOA signatures, with an in-process EIP-1193 test provider. They do not contact WalletConnect or a real extension.
- Covered: same-address account reuse, different-address separation, demo-entry separation, bound contact preservation, reset invalidation, one-use challenges, concurrent replay, expiry, wrong origin/chain/message/address/signature, unsupported chains, rejection, cancellation with late completion, duplicate requests, account/chain/disconnect events, silent account changes, allowed RPC methods and listener cleanup.

## Browser checks

Tested using the available in-app browser against local dev (4173) and production preview (4175):

- Login and wallet dialog load; production preview console reported no errors during this smoke check.
- WalletConnect entry, no-extension state and collapsed wallet-app links render.
- Missing Project ID gives a visible error toast; does not log in; returns focus to the connection action.
- Initial focus, forward/backward boundary Tab cycling, Escape close, close cleanup and trigger focus restoration.
- Backdrop click does not close the dialog.
- Reopen starts clean. Demo login closes and navigates to the assets page.
- 1440×900 desktop; 390×680 narrow viewport; 1280×480 low viewport. At narrow width no horizontal page overflow; in constrained heights the body scrolls while the close control remains visible.
- Active open dialog retains expanded wallet-app options across viewport changes.

## Unverified / required follow-up

- WalletConnect live pairing, QR scanning, relay failures, expired pairing, pairing cancellation and reconnection: configure a project-owned Reown Project ID and permitted origins, then test with actual wallets. No Project ID was available in this task. The SDK does not cancel a wallet's outstanding prompt; the site discards late results and blocks overlapping requests until the previous provider request settles.
- Actual installed EIP-6963/legacy browser extensions, cross-wallet interoperability, device switch/deep-link return and real-wallet signing/rejection: perform with a disposable test wallet. The available browser had no extension installed.
- Pending connection/signature runtime UI, timeout, route-change cancellation, network-loss recovery: automated orchestration checks cover major state guards, but these UI states still require live-wallet runtime testing.
- QR rendering/scan readability and clipboard URI delivery require a live pairing URI.
- Actual phone/tablet touch input, orientation rotation, virtual keyboard, safe-area hardware, dynamic browser chrome, 200% browser zoom, OS text enlargement, high contrast, reduced-motion animation timing, long wallet names and all six languages' visual layouts remain unverified. Test on the relevant browsers/devices with the dialog both open and signing.
- Screen-reader announcements and layered-dialog interactions were not tested with assistive technology; verify on supported desktop/mobile screen readers.
- Only EOA signatures are implemented. EIP-1271/6492 smart-contract wallets and non-EVM authentication are outside this phase.

## Configuration

Set `VITE_WALLETCONNECT_PROJECT_ID` in `.env.local` using `.env.example`, then restart/rebuild. This public project identifier is not a wallet key. Never paste a seed phrase or private key. Real platform authentication requires server-issued challenges, server signature verification, authenticated sessions, account binding rules and business-data authorization before production use.

## Unified picker follow-up

Replaced the separate connection/app-radio sections with one wallet list and a 更多錢包 disclosure. Removed selection/confirmation UI; provider rows connect directly, fallback rows retain wallet-app deep links. Extra wallets, copy-link and demo remain available under More. Added two picker tests covering installed-provider precedence and duplicate announcements; all ten picker/signature tests passed. Lint, locale validation (3657 keys) and build passed.

In-app browser: checked the default list, expanded extra wallets and utility actions, keyboard Enter collapse with retained focus, and active expanded state at 390×680 (no horizontal overflow, close control visible). Actual installed-extension rendering/deduplication is covered by helper tests, not a live extension check. The prior unverified live-wallet, device, zoom, assistive-technology and motion cases still require follow-up.

## Wallet icon path fix

Moved the five wallet SVGs from `public/wallets` to imported `src/assets/wallets` assets. The previous BASE_URL-based URL depended on the standalone public directory; the root app only maps/copies the public assets subtree. Vite now embeds these small SVGs in the component bundle for either entry. Standalone production-preview browser confirmed all five images complete with nonzero natural width and data-image URLs. Both build commands and lint were run; mobile/device/interaction checks were not repeated for this asset-only fix.

## Official AppKit replacement (latest scope)

Supersedes the custom picker checks above. AppKit 2.0.0 and its Ethers adapter now own selection, All Wallets/search, icons, QR and SIWX signing UI. The custom picker component, its row builder and hand-maintained icons are removed. The native dialog remains only an isolation/layout host for the official embedded component. The SIWX bridge keeps Mock accounts and requires verification before login; it rejects imported sessions, stale/cancelled requests and changed accounts. WalletConnect requests are limited to personal_sign.

Passed: 195 tests (including four AppKit SIWX bridge tests), lint, six-locale key validation, root build and standalone build. The final signature guard was retested with the AppKit bridge tests. Both builds retain existing bundle-size warnings. Browser production smoke check: missing Project ID, retry, Escape close, focus restoration and scroll-lock cleanup; no console errors observed. No SDK-generated catalog or login screen was tested: no project-owned ID was available.

Required after configuring ID: official wallet search, pagination, icons, wallet selection/deep links, QR, actual installed wallets, signature success/refusal, pending-close/late-result handling, replay, reconnect and account/network switches. Verify the embedded SDK layout adapter against desktop/narrow/low-height viewports, 200% zoom, virtual keyboard/safe areas, reduced motion/high contrast, long text, keyboard/assistive-technology focus and backdrop/layer safeguards. The prior custom-picker runtime checks do not establish these SDK behaviors. SDK wallet-list/UI language is supplied by Reown; do not claim six-language coverage for its internal screens. Production auth and smart-contract-wallet validation remain outside scope.


## Final connection-only revision (2026-12-04)

User requested Reown connection only; removed SIWX configuration and the SIWX bridge/tests. AppKit still owns wallet selection/search/icons/QR. Our loginFlow issues personal_sign and verifies single-use expiring challenges using the in-memory Mock API. Only successful verification calls platform signInAs/login. Added checks for silent account/network changes after verification. Root and standalone local env contain the project-owned ID, with local env files ignored by Git.

Observed in the rebuilt preview: official wallet list and All Wallets directory load, WalletConnect generates a real QR and enables Copy link, and the 360×640 QR fits with the close action reachable. Desktop screenshot at 1280×720 also fits; the container no longer leaves an empty side panel. Browser tab became unavailable during further interaction checks, so search filtering, backdrop/close/reopen and 393px checks are not treated as passed for this revision.

Not verified in a real wallet: mobile scanning/approval, injected-wallet connection, signature rejection/success and resulting UI navigation. Cryptographic signature success, rejection, cancellation, expiry/replay, account/network changes, and connection-only signing are covered by automated tests with generated test keys. Still unverified: 1440px, landscape/low-height, 200% zoom, virtual keyboard, safe-area devices, high contrast/reduced motion, keyboard focus trapping/return, and active breakpoint changes. These need UI/device follow-up; no real funds or production backend was introduced.

Final validation: ESLint passed; all 193 Node tests passed; standalone production build passed (existing bundle-size warnings remain); git diff --check passed. Runtime source has no siwx/siweConfig configuration or createAppKitAuth bridge.

## Development-server cache incident

Reproduced the user's connection error at localhost:5173: AppKit dynamic import failed, and the module request returned HTTP 504 Outdated Optimize Dep. Root node_modules/.vite/deps lacked the new AppKit modules and retained the previous ethereum-provider dependency. Rebuilt with `vite optimize --force` and restarted Vite through its config watcher. The same 5173 page then displayed the official wallet directory/icons; the user's native Chrome page also displayed the picker and detected installed MetaMask. Added development-only initialization error logging to make this boundary diagnosable. No authentication or billing configuration changes.

## Embedded wallet layout correction

Removed the shared overlay body's second scroll area and scrollbar gutter; reset SDK card margins in low-height viewports. Added a scoped shadow-root layout adapter (with observer cleanup) to preserve SDK content/actions while making wallet grids three equal columns and wallet buttons fit those cells. Constrained list/search height to the available safe-area-adjusted viewport, reserving SDK header/search/card spacing.

Browser checks: 360×640 three columns; 393×400 scrolling wallet list; 1440×642 three columns and intact rounded dialog. At 393×400 the outer body measured clientHeight=scrollHeight=364 and router clientHeight=scrollHeight=296, so neither scrolls; only the grid does. Search for MetaMask returned its wallet and retained the query while resizing; clearing it restored the full grid. No login code changed. ESLint and standalone build passed. Not checked this revision: real wallet approval/signature, physical device safe areas/virtual keyboard, 200% zoom/system text enlargement, reduced motion/high contrast, full keyboard focus trapping/return, backdrop and close/reopen. These require follow-up device/input verification.

## Embedded close regression

Reproduced clicking the official header close and remaining in Connect Wallet. SDK ModalController.close intentionally does not publish PublicStateController.open=false with enableEmbedded. Removed the invalid public-state close subscription; bridge the official header's composed click and Escape to the shared native dialog's existing close flow. AbortSignal owns listener cleanup, cancellation precedes disconnect, and layout styles stay until close animation/unmount. Verified desktop close from Connect and All Wallets, repeated reopen, Escape, focus return to 連接錢包, zero open dialogs and cleared body scroll lock. No real-wallet signatures or mobile/zoom/assistive-technology checks performed for this close-only fix.
