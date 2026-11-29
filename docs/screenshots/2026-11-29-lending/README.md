# 借贷 文档截图（2026-11-29）

前台：`newtrend-website` 本地开发环境，真实账户，PC 1440px（截到页脚前）/ 手机 390px（2 倍清晰度，整页）。
后台：运营系统 `/admin/lending/*`，PC 1440px（还款记录表格较宽，用 2100px 截全）。
数据为各页面内存中的演示数据；为展示申请流程，前台截图前在页面内存里给真实账户临时加了 USDT / BTC / ETH 余额。
截图隐藏了操作后的弹出提示（提交申请那张除外）。

## 前台 `public/`（文件名前缀 `pc-` / `phone-`）

| 编号 | 页面 / 状态 |
|---|---|
| 01-market | 借贷市场 `/earn/loan`（各币种产品、日利率、可借区间、期限） |
| 02-borrow-empty | 申请借款：未填写 |
| 03-borrow-filled | 申请借款：已填写金额，显示借款摘要、预留质押 |
| 04-borrow-submitted | 提交申请成功（进入待审核） |
| 05-my-ongoing | 我的借贷 · 进行中（待审核、借贷中、还款中） |
| 06-my-completed | 我的借贷 · 已结清 |
| 07-my-other | 我的借贷 · 其他（已拒绝等） |
| 08-order-pending | 借款详情：待审核（可取消申请） |
| 09-order-active | 借款详情：借贷中 |
| 09b-order-repaying | 借款详情：还款中（部分已还） |
| 10-repay-sheet | 还款弹层 |

## 后台 `admin/`

| 编号 | 页面 / 状态 |
|---|---|
| 01-products | 产品管理列表 |
| 02-product-unpublish-confirm | 下架确认弹窗 |
| 03-product-new | 新增产品（单页分组表单） |
| 04-product-edit | 编辑产品（期限与日利率、质押、申请条件） |
| 05-orders | 订单管理列表（待审核在前） |
| 06-order-review | 审核借款弹窗（申请信息、预留质押、申请条件核验） |
| 06b-order-reject-confirm | 拒绝确认（释放预留质押） |
| 06c-orders-after-approve | 批准放款后的列表 |
| 07-order-detail | 借款详情（只读） |
| 09-repayment | 还款记录 |
| 10-risk-policy | 风控设置（预警线、处置线、人工处置） |
| 11-operation-log | 操作日志（含上面的批准放款） |
