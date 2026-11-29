# 金融理财 文档截图（2026-11-29）

前台：`newtrend-website` 本地开发环境，真实账户，PC 1440px（截到页脚前）/ 手机 390px（2 倍清晰度，整页）。
后台：运营系统 `/admin/earn/*`，PC 1440px。
数据为各页面内存中的演示数据；为展示申购流程，前台截图前在页面内存里给真实账户临时加了 20,000 USDT。
截图隐藏了操作后的弹出提示（申购成功那张除外）。

## 前台 `public/`（文件名前缀 `pc-` / `phone-`）

| 编号 | 页面 / 状态 |
|---|---|
| 01-landing | 金融频道首页 `/earn` |
| 02-products | 理财产品列表 `/earn/simple`（热门精选、全部/活期/定期筛选） |
| 03-detail-flexible | 活期产品详情（USDT 活期） |
| 04-detail-fixed | 定期产品详情（USDT 180 天） |
| 05-subscribe-empty | 申购弹窗：未填写 |
| 06-subscribe-filled | 申购弹窗：已填写金额，显示预计收益与时间线 |
| 07-subscribe-success | 申购成功（进入审核中） |
| 08-portfolio-holdings | 我的理财 · 持仓（活跃、已到期、赎回中） |
| 09-holding-detail | 持仓详情弹窗 |
| 10-redeem-flexible | 活期赎回弹窗（全额 / 部分） |
| 11-redeem-fixed-early | 定期提前赎回弹窗（收益归零提示） |
| 12-portfolio-orders | 我的理财 · 申购单（审核中、已拒绝、已完成） |
| 13-portfolio-redemptions | 我的理财 · 赎回单（审核中、已完成） |
| 14-portfolio-rewards | 我的理财 · 收益明细 |

## 后台 `admin/`

| 编号 | 页面 / 状态 |
|---|---|
| 01-products | 产品管理列表 |
| 02-product-delist-confirm | 下架确认弹窗 |
| 03-product-new | 新增产品（单页分组表单） |
| 04-product-edit-fixed | 编辑定期产品（含提前赎回、手续费、募集进度） |
| 05-product-edit-flexible | 编辑活期产品 |
| 06-orders | 申购订单列表（待审核在前） |
| 07-order-review | 审核申购弹窗（通过 / 拒绝） |
| 07b-orders-after-approve | 审核通过后的列表（审核人已记录） |
| 08-order-detail | 申购订单详情（已完成，只读） |
| 09-holdings | 持仓管理列表 |
| 10-holding-rewards-drawer | 持仓收益抽屉 |
| 11-redemptions | 赎回记录列表（待审核在前） |
| 12-redemption-review | 审核赎回弹窗（通过并结算 / 拒绝） |
| 12b-redemptions-after-settle | 结算后的赎回列表 |
| 13-rewards | 收益记录列表 |
| 14-logs | 操作日志（含上面的审核与结算记录） |
| 15-log-detail | 操作日志详情 |
