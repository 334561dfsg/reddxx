# New Trends 独立前端

以 newtrendcapital.com 当前公开页面及已登录账户界面为参照，放在仓库根目录的独立 Vue 3 + Vite 项目。没有修改现有管理后台，不依赖后台路由或 Ant Design 管理界面样式。

## 运行

在仓库根目录执行一次 `npm run dev` 即可，原型总入口为 http://localhost:5173/ ，新站为 http://localhost:5173/NewQuantCapital/ 。无需单独启动 4173。

在仓库根目录执行 `npm run build` 同时构建所有原型，`npm run preview` 启动统一生产预览。新站仍以独立 HTML 页面加载，样式和路由不影响其他原型。服务器部署时，`/NewQuantCapital/*` 应回退到对应的 `index.html`。

## 已实现界面

- 首页：行情条、主视觉、市场分类、功能卡片、支付标志、新闻、成员轮播、合作伙伴、页脚。
- 桌面下拉导航、手机导航抽屉、客服演示、语言面板。
- 合约 / 期权 / 现货界面：108 个市场快照、交易对搜索、自选、周期、K 线示意、盘口、杠杆、限价/市价、金额校验、模拟委托与记录。
- 理财列表、分类与排序、产品详情、申购弹窗；借贷入口。
- AI 量化入口、9 个策略、筛选/排序、我的策略与每日统计页；6 档量化基金、持仓、赎回与派息明细。
- 资产总览、账户切换、显隐金额、划转、记录、充值/提现演示表单。
- C2C 报价选择、买卖数量与金额计算、订单与收款账户。
- 繁中、英文、法文、德文、日文、韩文六套语言路由；新闻每语言 20 条、分类、加载更多、独立详情与原文链接；公益轮播、8 个项目、捐赠弹窗。
- 登录/注册/重置密码演示；个人资料、邮箱/手机绑定、登录/资金密码、两步验证、设备管理、基础/高级 KYC、联合账户、邀请与二维码、奖励任务、11 题问卷、帮助中心。
- 已采集关于、隐私、服务条款、用户协议、风险披露、监管信息的公开文本。

## 数据与边界

这是可运行的前端演示，不连接原站 API。默认展示已登录界面；账户资料为虚构数据。所有 mock 业务数据只存在内存中（不写入浏览器存储），刷新即重置。

页面不直接读写 mock store，而是调用 `src/api/` 下的异步接口（目前理财、量化基金、AI 策略、C2C、资产/钱包、交易、首页行情与资讯已迁移；交易页与首页行情走同一个模拟 WebSocket，价格实时跳动），由 `src/api/transport.js` 模拟网络延迟（300–800ms）、返回 JSON 快照和带错误码的失败，方便原型提前呈现骨架屏、提交中和失败重试状态；将来接入真实 API 只需替换 transport。调试参数：`?mock-delay=0`（或毫秒数）取消/固定延迟，`?mock-fail=earn`（服务名：`earn`、`quantFund`、`strategy`、`c2c`、`wallet`、`trade`、`news`；`?mock-fail=market` 让行情断线，`?mock-stream=flaky` 每 20 秒断线一次；或 `all`）让该服务全部失败。

资金统一走 `src/mock/ledger.js` 的分账户、分币种账本：“真實”初始为空，“模擬”初始为 100,000 USDT / 100,000 USDC / 2 BTC / 30 ETH / 500 SOL。理财、量化基金、策略、交易、C2C、捐赠与兑换都通过账本扣款和入账，两种模式的记录互不影响。种子数据以页面加载时间为基准（`src/mock/clock.js`），到期、结算等生命周期按同一时钟推导。借贷使用根目录 dev server 的共享内存 mock（与管理后台共用），独立于账本。

行情基于采集时的快照；首页每 2.4 秒分批模拟价格变化，按上一笔价格触发红绿淡出提示，可暂停更新，后台标签页停止更新。首页合作伙伴标识连续循环滚动，支持悬停、键盘聚焦和按钮暂停；减少动态效果偏好下静态展示全部标识。K 线和盘口为确定性示意数据。演示账本仅用于本地演示，不用于实际交易结算。未采集到的成交量显示“—”。原站动态数字与本地快照会不同。

原站的图片、字体、图标及视频已放在 `public/assets`，资源来源映射见 `asset-sources.json`。展示的品牌、合作关系、收益率及监管声明属于来源网站内容，本项目不验证或背书这些声明。未复制登录凭据、私有账户信息、充值地址或真实证件。没有外部表单提交、钱包签名或真实客服发送。

新闻详情保留原站标题和摘要，并提供自行撰写的多语言简述与原文入口，未复制第三方完整正文。当前新闻快照为每语言 20 条，不包含全部历史。账户表单使用本地演示校验、状态与虚构资料，未接入邮件/短信、认证审核、商家服务或原站账户后端；专业图表工具仍为示意。法律文档语言沿用原站回退行为（部分语言显示英文）。

各页按原站独立限宽居中：新闻/资产 1400px，个人中心/帮助/法律 1280px，理财/量化/奖励 1440px，邀请 1080px，安全与认证表单 768px；本网站不使用管理后台的全屏布局约束。

## 代码结构

- `src/routes.js`：命名路由表（无 DOM 依赖，供测试解析）；`src/main.js` 只负责创建应用。
- `src/mock/`：时钟、ID、价格快照、账本与目录事实（`catalog.js`）；各业务 store（`earnPortfolio.js`、`quantFundPortfolio.js`、`strategyPortfolio.js`、`tradingFunds.js`、`c2cStore.js`、`walletRecords.js`）只通过账本改动资金。
- `src/components/ui/`、`src/utils/format.js`、`src/utils/coinAssets.js`：共享组件与格式化；`src/components/overlay/` 为弹窗内容，`Overlay.vue` 只做外壳；`src/pages/account/` 为个人中心子页（参照 gmxx.io/personal 的功能与交互：侧栏、偏好设定、安全中心、身份认证、帐变记录、邀请好友、消息通知、清除快取；数据来自 `src/api/profile.js` 的本地内存 Mock）。
- `src/platform/`：引用仓库根目录共享模块（反馈 toast、借贷规则与客户端）的唯一入口。
- `src/styles/index.css`：全局样式入口；`tokens.css` 是唯一的 `--nt-*` 定义处；领域样式由各页面引入。
- 约定与历次决定记录在 `AGENTS.md`，重构说明见 `docs/designs/2026-11-26-frontend-review-and-refactor.md`。

## 测试与检查

在本目录执行：

- `npm test`：单元测试（路由表、账本与生命周期、种子有效性、申购资格、模式隔离、各业务规则）。
- `npm run test:sites`、`npm run check:locales`、`npm run build`。
- `npm run css:dead`、`npm run css:overridden`：报告无引用的选择器与被同选择器覆盖的声明（加 `--write` 应用，应用后需目视确认）。
- 根目录 `npm run check:feedback`：反馈必须使用 toast。

`design-qa.md` 与 `qa/` 保存早期的视觉对照记录与截图。浏览器检查在桌面宽度进行，不代表 Safari 或真机验收。

## 语言包维护

界面文案统一使用 `src/locales/<语言>/<模块>.json` 和固定翻译键，例如 `profile.changePassword.title`。六种语言的键和插值参数保持一致；默认回退英文。新闻和法律正文独立存放于 `src/content/`。旧的中文原文匹配、别名表和补充翻译表已删除。

新增文案时同步补齐六套语言包，然后在根目录运行 `npm run check:locales --prefix newtrend-website`。调用示例与状态保持规则见 [语言包说明](src/locales/README.md)。

站内 URL 不携带语言段；语言切换保留当前 URL，并通过本地偏好保存。旧的带语言链接自动跳转到对应新地址。

### Official wallet login (Reown AppKit)

Wallet selection, All Wallets/search, wallet icons, and QR pairing UI are supplied by `@reown/appkit` with `@reown/appkit-adapter-ethers`. There is no custom wallet list or fake QR fallback. `components/overlay/WalletConnect.vue` mounts the official embedded component inside the existing native dialog; only modal isolation, close-animation cleanup and fixed-header/body-scroll layout remain application-owned.

Set your own public `VITE_WALLETCONNECT_PROJECT_ID` in `.env.local` using `.env.example`, allowlist the deployed origin in Reown, and restart/rebuild. Until configured the entry shows an explicit configuration error. The project ID is not a secret; never provide a seed phrase or private key. The SDK's visible text and wallet catalog are owned by Reown (the installed version's UI is English).

AppKit is connection-only: no Reown SIWX/SIWE or embedded authentication is configured. After connection, `wallet/loginFlow.js` requests `personal_sign` and verifies it through our own in-memory `api/walletAuthService.js`; platform login/session handling remains application-owned. Connecting alone never signs into the platform: a single-use, five-minute challenge must be signed and verified first. Only EVM EOA signatures on Ethereum, BNB Chain, Polygon, Arbitrum, Optimism and Base are supported in this phase. No transactions, token approvals, onramp or swap features are enabled. WalletConnect protocol storage is in memory; SDK connector preferences may be cached by AppKit. Platform accounts remain Mock and reset on reload. The existing prototype ledger/profile is still seeded/mode-based, not production per-wallet data isolation. No implicit binding or account merging.

Production requires server-issued challenges, server-side signature verification, secure sessions, account-binding rules and business-data authorization. EIP-1271/6492 contract wallets and non-EVM authentication are not implemented. Official directory/QR/real-wallet runtime validation remains pending a project-owned ID and test wallet.

Checks: `node --test tests/appkit-auth.test.mjs tests/wallet-auth.test.mjs`, `npm run lint`, `npm run check:locales`, `npm test`, `npm run build`.
