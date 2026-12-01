const sectionPage = () => import('../../pages/admin/system/SectionPage.vue')

export const consoleRoutes = [
  { path: 'earn/products/new', name: 'earn-admin-product-new', component: () => import('../../pages/admin/earn/EarnProductEditorPage.vue'), meta: { title: '理财管理 / 新增产品' } },
  { path: 'earn/products/:id/edit', name: 'earn-admin-product-edit', component: () => import('../../pages/admin/earn/EarnProductEditorPage.vue'), meta: { title: '理财管理 / 编辑产品' } },
  { path: 'earn', redirect: '/admin/earn/products' },
  { path: 'earn/products', name: 'earn-admin-products', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 产品管理', earnSection: 'products' } },
  { path: 'earn/orders', name: 'earn-admin-orders', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 申购订单', earnSection: 'orders' } },
  { path: 'earn/holdings', name: 'earn-admin-holdings', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 持仓管理', earnSection: 'holdings' } },
  { path: 'earn/redemptions', name: 'earn-admin-redemptions', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 赎回记录', earnSection: 'redemptions' } },
  { path: 'earn/rewards', name: 'earn-admin-rewards', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 收益记录', earnSection: 'rewards' } },
  { path: 'earn/user-progress', name: 'earn-admin-user-progress', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 用户专属进度', earnSection: 'userProgress' } },
  { path: 'earn/logs', name: 'earn-admin-logs', component: () => import('../../pages/admin/earn/EarnManagementPage.vue'), meta: { title: '理财管理 / 操作日志', earnSection: 'logs' } },

  {
    path: '',
    name: 'dashboard',
    component: sectionPage,
    meta: {
      title: '仪表盘',
      desc: '展示系统关键指标和实时健康度。'
    }
  },
  {
    path: 'platform-report',
    name: 'platform-report',
    component: () => import('../../pages/admin/system/PlatformReportPage.vue'),
    meta: {
      title: '平台报表',
      desc: '查看平台资金、用户、充值提现与周期交易的只读快照。'
    }
  },
  {
    path: 'platform/demo-account-config',
    name: 'platform-demo-account-config',
    component: () => import('../../pages/admin/platform/DemoAccountConfigPage.vue'),
    meta: {
      title: '平台配置 / 模拟账户配置',
      desc: '配置前台模拟账户获取资金金额与月度次数限制。'
    }
  },
  {
    path: 'platform/point-control-config',
    name: 'platform-point-control-config',
    component: () => import('../../pages/admin/platform/PointControlConfigPage.vue'),
    meta: {
      title: '平台配置 / 点控配置',
      desc: '配置交割合约用户点控的输赢比例。'
    }
  },
  {
    path: 'customer-service/workbench',
    name: 'customer-service-workbench',
    component: () => import('../../pages/admin/customer-service/CustomerServiceWorkbenchPage.vue'),
    meta: {
      title: '客服管理 / 操作面板',
      desc: '演示处理前台用户咨询、人工回复与结束会话。'
    }
  },
  {
    path: 'users',
    redirect: '/admin/users/list'
  },
  {
    path: 'users/list',
    name: 'users-list',
    component: () => import('../../pages/admin/user/UserListPage.vue')
  },
  {
    path: 'users/deposit-report',
    name: 'users-deposit-report',
    component: () => import('../../pages/admin/user/UserDepositReportPage.vue'),
    meta: { title: '用户管理 / 用户充值报表', desc: '按代理、业务员和日期逐笔查询充值订单，导出全部筛选结果。' }
  },
  { path: 'users/performance-report', redirect: '/admin/users/deposit-report' },
  { path: 'users/:uid/product-progress', name: 'users-product-progress', component: () => import('../../pages/admin/user/UserProductProgressPage.vue'), meta: { title: '用户管理 / 产品专属进度' } },
  {
    path: 'users/operation-logs',
    name: 'users-operation-logs',
    component: () => import('../../pages/admin/user/UserOperationLogPage.vue'),
    meta: {
      title: '用户管理 / 用户操作日志',
      desc: '查询所有会改变用户资料、权限、资金、等级、状态或风控结果的审计日志。'
    }
  },
  {
    path: 'users/withdraw-audit',
    name: 'users-withdraw-audit',
    component: () => import('../../pages/admin/user/WithdrawAuditPage.vue'),
    meta: {
      title: '用户管理 / 出金审核',
      desc: '审核用户出金申请，查看出金金额、账户、链路与处理状态。'
    }
  },
  {
    path: 'users/deposit-orders',
    name: 'users-deposit-orders',
    component: () => import('../../pages/admin/user/DepositOrdersPage.vue'),
    meta: {
      title: '用户管理 / 入金审核',
      desc: '审核用户入金申请，核对充值凭证并手动关联链上通知记录。'
    }
  },
  {
    path: 'users/control-log',
    name: 'users-control-log',
    component: () => import('../../pages/admin/user-control/UserControlLogPage.vue'),
    meta: {
      title: '用户管理 / 用户控制日志'
    }
  },
  {
    path: 'contracts/panel',
    name: 'contracts-panel',
    component: () => import('../../pages/admin/contracts/ContractsPanelPage.vue')
  },
  {
    path: 'perpetual/overview',
    name: 'perpetual-overview',
    component: () => import('../../pages/admin/perpetual/PerpetualManagementPage.vue')
  },
  {
    path: 'perpetual/leverage-template',
    name: 'perpetual-leverage-template',
    component: () => import('../../pages/admin/perpetual/PerpetualLeverageTemplatePage.vue')
  },
  {
    path: 'perpetual/user-monitor',
    name: 'perpetual-user-monitor',
    redirect: '/admin/perpetual/contract-monitor'
  },
  {
    path: 'perpetual/contract-monitor',
    name: 'perpetual-contract-monitor',
    component: () => import('../../pages/admin/perpetual/PerpetualContractMonitorPage.vue')
  },
  {
    path: 'perpetual/manual-line',
    name: 'perpetual-manual-line',
    component: () => import('../../pages/admin/perpetual/PerpetualManualLinePage.vue')
  },
  {
    path: 'perpetual/contract-log',
    name: 'perpetual-contract-log',
    component: () => import('../../pages/admin/perpetual/PerpetualControlLogPage.vue')
  },
  {
    path: 'perpetual/report',
    name: 'perpetual-report',
    component: () => import('../../pages/admin/perpetual/PerpetualReportPage.vue')
  },
  {
    path: 'perpetual/guide',
    name: 'perpetual-guide',
    component: () => import('../../pages/admin/perpetual/GuidePage.vue')
  },
  {
    path: 'perpetual/orders',
    name: 'perpetual-orders',
    component: () => import('../../pages/admin/perpetual/PerpetualOrderPage.vue')
  },
  {
    path: 'delivery',
    redirect: '/admin/delivery/contracts'
  },
  {
    path: 'delivery/contract',
    redirect: '/admin/delivery/contracts'
  },
  {
    path: 'delivery/contracts',
    name: 'delivery-contracts',
    component: () => import('../../pages/admin/delivery/DeliveryManagementPage.vue')
  },
  {
    path: 'delivery/templates',
    name: 'delivery-templates',
    component: () => import('../../pages/admin/delivery/DeliveryTemplatePage.vue')
  },
  {
    path: 'delivery/auto-rules',
    name: 'delivery-auto-rules',
    component: () => import('../../pages/admin/delivery/DeliveryAutoRuleListPage.vue')
  },
  {
    path: 'delivery/control',
    name: 'delivery-control',
    component: () => import('../../pages/admin/delivery/DeliveryManualControlPage.vue'),
    meta: {
      title: '交割合约 / 手动场控',
      desc: '三栏式收割中心：全盘风险热力、价格拨盘与大户追踪。'
    }
  },
  {
    path: 'delivery/harvest-control',
    name: 'delivery-harvest-control',
    component: () => import('../../pages/admin/delivery/DeliveryHarvestControlPage.vue'),
    meta: {
      title: '交割合约 / 手动场控（Radar）',
      desc: '两层式场控：L1 全局收割监控，L2 单档位精准操盘。'
    }
  },
  {
    path: 'delivery/rule-history',
    name: 'delivery-rule-history',
    component: () => import('../../pages/admin/delivery/DeliveryRuleHistoryPage.vue')
  },
  {
    path: 'delivery/rule-statistics',
    name: 'delivery-rule-statistics',
    component: () => import('../../pages/admin/delivery/DeliveryRuleStatisticsPage.vue')
  },
  {
    path: 'delivery/report',
    name: 'delivery-report',
    component: () => import('../../pages/admin/delivery/DeliveryReportPage.vue')
  },
  {
    path: 'delivery/guide',
    name: 'delivery-guide',
    component: () => import('../../pages/admin/delivery/DeliveryGuidePage.vue')
  },
  {
    path: 'delivery/orders',
    name: 'delivery-orders',
    component: () => import('../../pages/admin/delivery/DeliveryOrderPage.vue')
  },
  {
    path: 'delivery/user-control',
    name: 'delivery-user-control',
    component: () => import('../../pages/admin/user-control/ModuleUserControlPage.vue'),
    props: { moduleKey: 'delivery' },
    meta: { title: '交割合约 / 用户点控', desc: '仅在目标用户交割合约到期结算时控制盈亏方向，不改变K线与实时盈亏。' }
  },
  {
    path: 'delivery/overview',
    redirect: '/admin/delivery/contracts'
  },
  {
    path: 'delivery/config',
    redirect: '/admin/delivery/control'
  },
  {
    path: 'assets',
    redirect: '/admin/assets/currencies'
  },
  {
    path: 'assets/currencies',
    redirect: '/admin/system/currencies'
  },
  {
    path: 'assets/exchange-rate',
    name: 'assets-exchange-rate',
    component: () => import('../../pages/admin/assets/AssetsExchangeRatePage.vue'),
    meta: {
      title: '平台配置 / 闪兑汇率管理',
      desc: '维护前台闪兑使用的币种汇率。'
    }
  },
  {
    path: 'assets/public-deposit-addresses',
    name: 'assets-public-deposit-addresses',
    component: () => import('../../pages/admin/assets/AssetsPublicDepositAddressPage.vue'),
    meta: {
      title: '平台配置 / 公共收款地址',
      desc: '按币种与网络维护充值收款地址。'
    }
  },
  {
    path: 'assets/fee-template',
    name: 'assets-fee-template',
    component: () => import('../../pages/admin/assets/AssetsFeeTemplatePage.vue'),
    meta: {
      title: '平台配置 / 闪兑费率模板',
      desc: '维护前台闪兑手续费模板。'
    }
  },
  {
    path: 'assets/manual-collect',
    name: 'assets-manual-collect',
    component: () => import('../../pages/admin/assets/AssetsManualCollectPage.vue'),
    meta: {
      title: '平台配置 / 手动归集',
      desc: '发起资产手动归集并查看提交状态。'
    }
  },
  {
    path: 'assets/collect-records',
    name: 'assets-collect-records',
    component: () => import('../../pages/admin/assets/AssetsCollectRecordsPage.vue'),
    meta: {
      title: '平台配置 / 归集记录',
      desc: '查看资产归集处理记录。'
    }
  },
  {
    path: 'assets/address-logs',
    name: 'assets-address-logs',
    component: () => import('../../pages/admin/assets/AssetsAddressLogsPage.vue'),
    meta: {
      title: '平台配置 / 链上交易日志',
      desc: '查看链上充值、提币与地址相关交易日志。'
    }
  },
  {
    path: 'assets/overview',
    redirect: '/admin/assets/currencies'
  },
  {
    path: 'assets/transfer',
    redirect: '/admin/assets/manual-collect'
  },
  {
    path: 'system/currencies',
    name: 'system-currencies',
    component: () => import('../../pages/admin/assets/AssetsCurrencyPage.vue'),
    meta: {
      title: '平台配置 / 币种管理',
      desc: '统一维护平台支持的币种、精度与网络配置'
    }
  },
  {
    path: 'liquidity/versus/params',
    name: 'liquidity-versus-params',
    component: sectionPage,
    meta: {
      title: '流动性挖矿 / 对赌版 / 参数看板',
      desc: '查看对赌版参数模板和当前生效值。'
    }
  },
  {
    path: 'liquidity/versus/logs',
    name: 'liquidity-versus-logs',
    component: sectionPage,
    meta: {
      title: '流动性挖矿 / 对赌版 / 触发日志',
      desc: '审计策略触发与执行回执。'
    }
  },
  {
    path: 'liquidity/locked/products',
    name: 'liquidity-locked-products',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedProductsPage.vue')
  },
  {
    path: 'liquidity/locked/orders',
    name: 'liquidity-locked-orders',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedOrdersPage.vue')
  },
  {
    path: 'liquidity/locked/yield-control',
    name: 'liquidity-locked-yield-control',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedYieldControlPage.vue')
  },
  {
    path: 'liquidity/locked/yield-adjustment-log',
    name: 'liquidity-locked-yield-adjustment-log',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedYieldAdjustmentLogPage.vue'),
    meta: {
      title: '流动性挖矿 / 收益调整日志',
      desc: '锁仓产品收益倍数调整审计记录。'
    }
  },
  {
    path: 'liquidity/locked/operation-log',
    name: 'liquidity-locked-operation-log',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedOperationLogPage.vue'),
    meta: {
      title: '流动性挖矿 / 操作日志',
      desc: '锁仓产品与收益调控等管理操作的审计记录。'
    }
  },
  {
    path: 'liquidity/locked/expiry-alerts',
    redirect: '/admin/liquidity/locked/orders'
  },
  {
    path: 'liquidity/locked/rules',
    name: 'liquidity-locked-rules',
    component: () => import('../../pages/admin/liquidity/LiquidityLockedRulesPage.vue')
  },
  {
    path: 'liquidity/locked/positions',
    redirect: '/admin/liquidity/locked/products'
  },
  {
    path: 'liquidity/locked/risk',
    redirect: '/admin/liquidity/locked/rules'
  },
  {
    path: 'lending',
    redirect: '/admin/lending/products'
  },
  {
    path: 'lending/products',
    name: 'lending-products',
    component: () => import('../../pages/admin/lending/LendingLedgerPage.vue')
  },
  {
    path: 'lending/products/new',
    name: 'lending-product-create',
    component: () => import('../../pages/admin/lending/LendingProductEditorPage.vue')
  },
  {
    path: 'lending/products/:id/edit',
    name: 'lending-product-edit',
    component: () => import('../../pages/admin/lending/LendingProductEditorPage.vue')
  },
  {
    path: 'lending/orders',
    name: 'lending-orders',
    component: () => import('../../pages/admin/lending/LendingLedgerPage.vue')
  },
  {
    path: 'lending/repayment',
    name: 'lending-repayment',
    component: () => import('../../pages/admin/lending/LendingLedgerPage.vue')
  },
  {
    path: 'lending/operation-log',
    name: 'lending-operation-log',
    component: () => import('../../pages/admin/lending/LendingLedgerPage.vue'),
    meta: {
      title: '信用借贷 / 操作日志',
      desc: '授信、产品与订单等管理操作的审计记录。'
    }
  },
  {
    path: 'lending/guide',
    name: 'lending-guide',
    redirect: '/admin/lending/products'
  },
  {
    path: 'lending/risk-policy',
    name: 'lending-risk-policy',
    component: () => import('../../pages/admin/lending/LendingRiskPolicyPage.vue')
  },
  {
    path: 'lending/credit-policy',
    name: 'lending-credit-policy',
    redirect: '/admin/lending/products'
  },
  {
    path: 'strategy',
    redirect: '/admin/strategy/templates'
  },
  {
    path: 'strategy/templates',
    name: 'strategy-templates',
    component: () => import('../../pages/admin/strategy/StrategyTemplatesPage.vue')
  },
  {
    path: 'strategy/templates/new',
    name: 'strategy-template-create',
    component: () => import('../../pages/admin/strategy/StrategyTemplateEditorPage.vue')
  },
  {
    path: 'strategy/templates/:id/edit',
    name: 'strategy-template-edit',
    component: () => import('../../pages/admin/strategy/StrategyTemplateEditorPage.vue')
  },
  {
    path: 'strategy/subscriptions',
    name: 'strategy-subscriptions',
    component: () => import('../../pages/admin/strategy/StrategyRecordsPage.vue'),
    meta: { strategySection: 'subscriptions' }
  },
  {
    path: 'strategy/daily-pnl',
    name: 'strategy-daily-pnl',
    component: () => import('../../pages/admin/strategy/StrategyRecordsPage.vue'),
    meta: { strategySection: 'daily-pnl' }
  },
  {
    path: 'strategy/settlements',
    name: 'strategy-settlements',
    component: () => import('../../pages/admin/strategy/StrategyRecordsPage.vue'),
    meta: { strategySection: 'settlements' }
  },
  {
    path: 'strategy/logs',
    name: 'strategy-logs',
    component: () => import('../../pages/admin/strategy/StrategyRecordsPage.vue'),
    meta: { strategySection: 'logs' }
  },
  {
    path: 'strategy/risk-policy',
    name: 'strategy-risk-policy',
    component: () => import('../../pages/admin/strategy/StrategyRiskPolicyPage.vue')
  },
  { path: 'news', name: 'news-articles', component: () => import('../../pages/admin/news/NewsArticlesPage.vue'), meta: { title: '内容管理 / 新闻文章' } },
  { path: 'news/new', name: 'news-article-create', component: () => import('../../pages/admin/news/NewsArticleEditorPage.vue'), meta: { title: '内容管理 / 新增文章' } },
  { path: 'news/categories', name: 'news-categories', component: () => import('../../pages/admin/news/NewsCategoriesPage.vue'), meta: { title: '内容管理 / 新闻分类' } },
  { path: 'news/categories/new', name: 'news-category-create', component: () => import('../../pages/admin/news/NewsCategoryEditorPage.vue'), meta: { title: '内容管理 / 新增分类' } },
  { path: 'news/categories/:id/edit', name: 'news-category-edit', component: () => import('../../pages/admin/news/NewsCategoryEditorPage.vue'), meta: { title: '内容管理 / 编辑分类' } },
  { path: 'news/:id/edit', name: 'news-article-edit', component: () => import('../../pages/admin/news/NewsArticleEditorPage.vue'), meta: { title: '内容管理 / 编辑文章' } },
  { path: 'regulatory', name: 'regulatory-entries', component: () => import('../../pages/admin/regulatory/RegulatoryEntriesPage.vue'), meta: { title: '内容管理 / 监管资讯' } },
  { path: 'regulatory/new', name: 'regulatory-entry-create', component: () => import('../../pages/admin/regulatory/RegulatoryEntryEditorPage.vue'), meta: { title: '内容管理 / 新增监管资讯' } },
  { path: 'regulatory/:id/edit', name: 'regulatory-entry-edit', component: () => import('../../pages/admin/regulatory/RegulatoryEntryEditorPage.vue'), meta: { title: '内容管理 / 编辑监管资讯' } },
  { path: 'charity', redirect: '/admin/charity/projects' },
  { path: 'charity/projects', name: 'charity-projects', component: () => import('../../pages/admin/charity/CharityProjectsPage.vue'), meta: { title: '公益 / 公益项目' } },
  { path: 'charity/projects/new', name: 'charity-project-create', component: () => import('../../pages/admin/charity/CharityProjectEditorPage.vue'), meta: { title: '公益 / 新增项目' } },
  { path: 'charity/projects/:id/edit', name: 'charity-project-edit', component: () => import('../../pages/admin/charity/CharityProjectEditorPage.vue'), meta: { title: '公益 / 编辑项目' } },
  { path: 'charity/stats', name: 'charity-stats', component: () => import('../../pages/admin/charity/CharityStatsPage.vue'), meta: { title: '公益 / 频道统计' } },
  ...['donations', 'logs'].map((section) => ({
    path: `charity/${section}`,
    name: `charity-${section}`,
    component: () => import('../../pages/admin/charity/CharityRecordsPage.vue'),
    meta: { title: `公益 / ${{ donations: '捐赠记录', logs: '操作日志' }[section]}`, charitySection: section }
  })),
  { path: 'c2c', redirect: '/admin/c2c/orders' },
  { path: 'c2c/quotes', name: 'c2c-quotes', component: () => import('../../pages/admin/c2c/C2CQuotesPage.vue'), meta: { title: 'C2C 交易 / 报价管理' } },
  { path: 'c2c/quotes/new', name: 'c2c-quote-create', component: () => import('../../pages/admin/c2c/C2CQuoteEditorPage.vue'), meta: { title: 'C2C 交易 / 新增报价' } },
  { path: 'c2c/quotes/:id/edit', name: 'c2c-quote-edit', component: () => import('../../pages/admin/c2c/C2CQuoteEditorPage.vue'), meta: { title: 'C2C 交易 / 编辑报价' } },
  { path: 'c2c/agreement', name: 'c2c-agreement', component: () => import('../../pages/admin/c2c/C2CAgreementPage.vue'), meta: { title: 'C2C 交易 / 交易协议' } },
  ...['orders', 'logs'].map((section) => ({
    path: `c2c/${section}`,
    name: `c2c-${section}`,
    component: () => import('../../pages/admin/c2c/C2CRecordsPage.vue'),
    meta: { title: `C2C 交易 / ${{ orders: '订单审核', logs: '操作日志' }[section]}`, c2cSection: section }
  })),
  {
    path: 'quant-fund',
    redirect: '/admin/quant-fund/products'
  },
  {
    path: 'quant-fund/products',
    name: 'quant-fund-products',
    component: () => import('../../pages/admin/quantFund/QuantFundProductsPage.vue'),
    meta: { title: 'AI 金融 / 产品管理' }
  },
  {
    path: 'quant-fund/products/new',
    name: 'quant-fund-product-create',
    component: () => import('../../pages/admin/quantFund/QuantFundProductEditorPage.vue'),
    meta: { title: 'AI 金融 / 新增产品' }
  },
  {
    path: 'quant-fund/products/:id/edit',
    name: 'quant-fund-product-edit',
    component: () => import('../../pages/admin/quantFund/QuantFundProductEditorPage.vue'),
    meta: { title: 'AI 金融 / 编辑产品' }
  },
  {
    path: 'quant-fund/user-progress',
    name: 'quant-fund-user-progress',
    component: () => import('../../pages/admin/quantFund/QuantFundUserProgressPage.vue'),
    meta: { title: 'AI 金融 / 用户专属进度' }
  },
  ...['orders', 'redemptions', 'payouts', 'logs'].map((section) => ({
    path: `quant-fund/${section}`,
    name: `quant-fund-${section}`,
    component: () => import('../../pages/admin/quantFund/QuantFundRecordsPage.vue'),
    meta: { title: `AI 金融 / ${{ orders: '申购订单', redemptions: '赎回审核', payouts: '收益记录', logs: '操作日志' }[section]}`, quantFundSection: section }
  })),
  {
    path: 'ai-quant',
    redirect: '/admin/ai-quant/products'
  },
  {
    path: 'ai-quant/products',
    name: 'ai-quant-products',
    component: () => import('../../pages/admin/aiQuant/AiQuantProductPage.vue')
  },
  {
    path: 'ai-quant/orders',
    name: 'ai-quant-orders',
    component: () => import('../../pages/admin/aiQuant/AiQuantOrderPage.vue')
  },
  {
    path: 'ai-quant/yield-records',
    name: 'ai-quant-yield-records',
    component: () => import('../../pages/admin/aiQuant/AiQuantYieldAdjustmentRecordsPage.vue')
  },
  {
    path: 'ai-quant/operation-log',
    name: 'ai-quant-operation-log',
    component: () => import('../../pages/admin/aiQuant/AiQuantOperationLogPage.vue'),
    meta: {
      title: 'AI量化交易 / 操作日志',
      desc: '产品与订单收益调整等管理操作的审计记录。'
    }
  },
  {
    path: 'ai-quant/yield-adjustment',
    redirect: '/admin/ai-quant/yield-records'
  },
  {
    path: 'ai-quant/control',
    redirect: '/admin/ai-quant/products'
  },
  {
    path: 'ai-quant/rules',
    name: 'ai-quant-rules',
    component: () => import('../../pages/admin/aiQuant/AiQuantRulePage.vue')
  },
  {
    path: 'portfolio',
    redirect: '/admin/portfolio/products'
  },
  {
    path: 'portfolio/products',
    name: 'portfolio-products',
    component: () => import('../../pages/admin/portfolio/PortfolioProductPage.vue')
  },
  {
    path: 'portfolio/yield-control',
    name: 'portfolio-yield-control',
    component: () => import('../../pages/admin/portfolio/PortfolioYieldControlPage.vue')
  },
  {
    path: 'portfolio/yield-adjustment-log',
    name: 'portfolio-yield-adjustment-log',
    component: () => import('../../pages/admin/portfolio/PortfolioYieldAdjustmentLogPage.vue')
  },
  {
    path: 'portfolio/orders',
    name: 'portfolio-orders',
    component: () => import('../../pages/admin/portfolio/PortfolioOrderPage.vue')
  },
  {
    path: 'portfolio/yield-records',
    name: 'portfolio-yield-records',
    component: () => import('../../pages/admin/portfolio/PortfolioYieldRecordsPage.vue')
  },
  {
    path: 'portfolio/operation-log',
    name: 'portfolio-operation-log',
    component: () => import('../../pages/admin/portfolio/PortfolioOperationLogPage.vue'),
    meta: {
      title: '投资组合 / 操作日志',
      desc: '产品配置、订单与赎回规则调整等管理操作审计记录。'
    }
  },
  {
    path: 'portfolio/rules',
    name: 'portfolio-rules',
    component: () => import('../../pages/admin/portfolio/PortfolioRulePage.vue')
  },
  {
    path: 'spot',
    redirect: '/admin/spot/products'
  },
  {
    path: 'spot/products',
    name: 'spot-products',
    component: () => import('../../pages/admin/spot/SpotProductPage.vue')
  },
  {
    path: 'spot/symbols',
    name: 'spot-symbols',
    component: () => import('../../pages/admin/spot/SpotSymbolPage.vue'),
    meta: {
      title: '平台配置 / 交易对管理',
      desc: '维护现货交易对、展示状态与排序。'
    }
  },
  {
    path: 'spot/orders',
    name: 'spot-orders',
    component: () => import('../../pages/admin/spot/SpotOrderPage.vue')
  },
  {
    path: 'users/tag-rules',
    name: 'users-tag-rules',
    component: () => import('../../pages/admin/user/UserTagRulePage.vue')
  },
  {
    path: 'users/vip-config',
    name: 'users-vip-config',
    component: () => import('../../pages/admin/user/VipConfigPage.vue')
  },
  {
    path: 'users/withdraw-policy',
    name: 'users-withdraw-policy',
    component: () => import('../../pages/admin/user/WithdrawPolicyPage.vue'),
    meta: {
      title: '平台配置 / 出金策略',
      desc: '配置用户出金维度、额度与命中优先级策略。'
    }
  },
  {
    path: 'users/vip-upgrades',
    name: 'users-vip-upgrades',
    component: () => import('../../pages/admin/user/CreditScoreUpgradesPage.vue')
  },
  {
    path: 'users/credit-score-config',
    name: 'users-credit-score-config',
    component: () => import('../../pages/admin/user/CreditScoreConfigPage.vue')
  },
  {
    path: 'users/credit-score-changes',
    name: 'users-credit-score-changes',
    component: () => import('../../pages/admin/user/CreditScoreChangesPage.vue')
  },
  {
    path: 'users/credit-score-audit',
    name: 'users-credit-score-audit',
    component: () => import('../../pages/admin/user/CreditScoreAuditPage.vue')
  },
  {
    path: 'users/verification-config',
    name: 'users-verification-config',
    component: () => import('../../pages/admin/user/VerificationConfigPage.vue')
  },
  {
    path: 'users/verification-audit',
    name: 'users-verification-audit',
    component: () => import('../../pages/admin/user/VerificationAuditPage.vue')
  },
  {
    path: 'users/verification-log',
    name: 'users-verification-log',
    component: () => import('../../pages/admin/user/VerificationLogPage.vue')
  },
  {
    path: 'agent',
    redirect: '/admin/agent/management'
  },
  {
    path: 'agent/management',
    name: 'agent-management',
    component: () => import('../../pages/admin/agent/AgentManagementPage.vue')
  },
  {
    path: 'agent/agent-report',
    name: 'agent-agent-report',
    component: () => import('../../pages/admin/agent/AgentReportPage.vue'),
    meta: {
      title: '代理/分销 / 代理报表',
      desc: '按日查看代理渠道佣金汇总，并查看当日产生佣金的代理列表。'
    }
  },
  {
    path: 'agent/level-commission',
    redirect: '/admin/agent/management'
  },
  {
    path: 'agent/applications',
    redirect: '/admin/agent/management'
  },
  {
    path: 'agent/agent-commission-config',
    name: 'agent-commission-config',
    component: () => import('../../pages/admin/agent/AgentCommissionConfigPage.vue'),
    meta: {
      title: '代理/分销 / 代理记佣配置',
      desc: '代理业务分佣默认比例与全局规则。'
    }
  },
  {
    path: 'agent/agent-commission-settlement',
    name: 'agent-commission-settlement',
    component: () => import('../../pages/admin/agent/AgentCommissionSettlementPage.vue'),
    meta: {
      title: '代理/分销 / 代理佣金结算',
      desc: '代理账期佣金复核、出款与入账处理。'
    }
  },
  {
    path: 'agent/referral-config',
    name: 'agent-referral-config',
    component: () => import('../../pages/admin/agent/ReferralConfigPage.vue'),
    meta: {
      title: '代理/分销 / 裂变分销配置',
      desc: '邀请裂变多级分佣规则配置。'
    }
  },
  {
    path: 'agent/referral-commission',
    name: 'agent-referral-commission',
    component: () => import('../../pages/admin/agent/ReferralCommissionPage.vue'),
    meta: {
      title: '代理/分销 / 裂变分佣记录',
      desc: '裂变分佣记录查询与状态管理。'
    }
  },
  {
    path: 'agent/referral-statistics',
    name: 'agent-referral-statistics',
    component: () => import('../../pages/admin/agent/ReferralStatisticsPage.vue'),
    meta: {
      title: '代理/分销 / 裂变分销统计',
      desc: '裂变分佣与订单汇总统计。'
    }
  },
  {
    path: 'system/site-config',
    name: 'system-site-config',
    component: () => import('../../pages/admin/system/SiteConfigPage.vue'),
    meta: {
      title: '平台配置 / 站点配置',
      desc: '维护站点名称、Logo 等品牌展示信息。'
    }
  },
  {
    path: 'system/social-links',
    name: 'system-social-links',
    component: () => import('../../pages/admin/system/SocialLinksPage.vue'),
    meta: {
      title: '平台配置 / 社媒配置',
      desc: '维护前台展示的国内外社媒链接。'
    }
  },
  {
    path: 'system/content-pages',
    name: 'system-content-pages',
    component: () => import('../../pages/admin/system/ContentPagesPage.vue'),
    meta: {
      title: '平台配置 / 内容页配置',
      desc: '维护前台关于、公司资质与白皮书页面内容。'
    }
  },
  {
    path: 'system/announcements',
    name: 'system-announcements',
    component: () => import('../../pages/admin/system/AnnouncementsPage.vue'),
    meta: {
      title: '平台配置 / 站内公告',
      desc: '发布前台右上角公告中心展示的系统公告。'
    }
  },
  {
    path: 'system/news',
    name: 'system-front-news',
    component: () => import('../../pages/admin/system/NewsManagementPage.vue'),
    meta: {
      title: '内容管理 / 新闻资讯（旧前台）',
      desc: '维护前台首页底部新闻模块与新闻资讯页面内容。'
    }
  },
  {
    path: 'system/sms-channels',
    name: 'system-sms-channels',
    component: () => import('../../pages/admin/system/SmsChannelsPage.vue'),
    meta: {
      title: '系统设置 / 短信通道',
      desc: '按国际区号配置短信服务商与接口参数。'
    }
  },
  {
    path: 'system/smtp-settings',
    name: 'system-smtp-settings',
    component: () => import('../../pages/admin/system/SmtpSettingsPage.vue'),
    meta: {
      title: '系统设置 / 邮件服务 (SMTP)',
      desc: '配置多条 SMTP 发信账户并分别启用。'
    }
  },
  {
    path: 'system/voice-alerts',
    name: 'system-voice-alerts',
    component: () => import('../../pages/admin/system/VoiceAlertSettingsPage.vue'),
    meta: {
      title: '平台配置 / 语音提醒',
      desc: '配置后台提示音总开关与各业务事件声音开关。'
    }
  },
  {
    path: 'system/locale-settings',
    name: 'system-locale-settings',
    component: () => import('../../pages/admin/system/LocaleSettingsPage.vue'),
    meta: {
      title: '平台配置 / 语言与区号',
      desc: '配置前台可选语言、默认语言与手机国际区号。'
    }
  },
  {
    path: 'system/error-codes',
    name: 'system-error-codes',
    component: () => import('../../pages/admin/system/ErrorCodePage.vue')
  }
]
