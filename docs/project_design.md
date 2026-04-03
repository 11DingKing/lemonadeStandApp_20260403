# 柠檬水小摊 - 项目设计文档

## 1. 系统架构

```mermaid
flowchart TD
    A[Android APK] --> B[Cordova Framework]
    B --> C[WebView Engine]
    C --> D[Game Core - HTML5/CSS3/JS]
    D --> E[Game Logic Module]
    D --> F[UI Rendering Module]
    D --> G[Ad Manager Module]
    D --> H[Storage Module]
    D --> J[Error Handler Module]
    D --> K[I18n Module]
    
    E --> E1[Recipe System]
    E --> E2[Sales Engine]
    E --> E3[Upgrade System]
    E --> E4[Resource Manager]
    
    G --> G1[Banner Ad - Bottom]
    G --> G2[Rewarded Video Ad]
    G --> G3[Interstitial Ad]
    
    H --> H1[localStorage]
    
    J --> J1[Global Exception Catch]
    J --> J2[Promise Rejection Handler]
    J --> J3[Network Status Monitor]
    J --> J4[Error Log Storage]
    
    K --> K1[Chinese - zh]
    K --> K2[English - en]
    
    B --> I[Cordova Plugins]
    I --> I1[admob-plus-cordova]
    I --> I2[cordova-plugin-vibration]
    I --> I3[cordova-plugin-statusbar]
    I --> I4[cordova-plugin-splashscreen]
```

## 2. 模块关系图

```mermaid
erDiagram
    GAME_STATE {
        number coins
        number day
        number reputation
        number totalEarnings
        number boostEndTime
    }
    RECIPE {
        number lemons
        number sugar
        number water
        number ice
        number price
    }
    INVENTORY {
        number lemons
        number sugar
        number ice
        number cups
    }
    UPGRADES {
        number standLevel
        number signLevel
        number equipmentLevel
        number decorationLevel
    }
    AD_STATE {
        number lastInterstitialTime
        number interstitialCount
        boolean rewardedReady
    }
    ERROR_LOG {
        string type
        object detail
        string time
        string userAgent
    }
    I18N_STATE {
        string currentLang
        object translations
    }
    
    GAME_STATE ||--|| RECIPE : has
    GAME_STATE ||--|| INVENTORY : has
    GAME_STATE ||--|| UPGRADES : has
    GAME_STATE ||--|| AD_STATE : tracks
    GAME_STATE ||--o{ ERROR_LOG : records
    GAME_STATE ||--|| I18N_STATE : uses
```

## 3. 页面与功能清单

| 页面 | 功能 |
|------|------|
| 主界面 | 状态栏(金币/天数/声望)、天气信息、配方调整(+/-按钮)、定价、库存概览、开始售卖、广告奖励入口 |
| 售卖动画页 | 进度条、实时售出/收入统计、顾客反馈消息流 |
| 日结算页 | 售出杯数、总收入、原料成本、净利润、顾客满意度、声望变化 |
| 商店页 | 购买原料(柠檬/糖/冰/杯子)、升级摊位/招牌/设备/装饰 |
| 统计页 | 总营业天数、总收入、总售出、最高日收入、成就系统(12个) |
| 隐私政策页 | 独立 HTML 页面，符合 Google Play 上架要求 |
| 服务条款页 | 独立 HTML 页面，符合应用商店合规要求 |

## 4. 广告策略

| 广告类型 | 位置/触发 | 频率控制 |
|----------|-----------|----------|
| Banner | 主界面底部常驻 | 始终显示 |
| Rewarded Video | 奖励按钮触发(100金币/双倍销售/免费原料) | 玩家主动，无限制 |
| Interstitial | 商店返回主界面/每15分钟 | 计时器(15min)+计数器(3次导航)双重控制 |

## 5. UI/UX 规范

- 主色调: `#FFC107`(柠檬黄), `#4CAF50`(清新绿), `#FF9800`(暖橙)
- 背景色: `#FFF8E1`(暖白), 卡片: `#FFFFFF`
- 字体: system-ui, 标题 20px, 正文 16px, 辅助 12px
- 圆角: 12px(卡片), 8px(按钮)
- 阴影: `0 2px 8px rgba(0,0,0,0.1)`
- 按钮最小尺寸: 48dp
- 间距系统: 8px / 16px / 24px

## 6. 项目文件结构

```
├── docker-compose.yml
├── .gitignore
├── README.md
├── label-00315.md
├── docs/
│   ├── project_design.md          # 项目设计文档
│   └── release-guide.md           # 发布指南(AdMob替换/签名/Google Play上架)
└── frontend-app/
    ├── Dockerfile
    ├── package.json
    ├── config.xml
    ├── res/
    │   ├── icons/android/          # 应用图标(各密度)
    │   └── screens/android/        # 启动画面
    ├── tests/
    │   ├── run-tests.js            # 单元测试(Node.js环境)
    │   └── lint-check.js           # 代码质量检查
    └── www/
        ├── index.html              # 主页面
        ├── privacy.html            # 隐私政策
        ├── terms.html              # 服务条款
        ├── css/
        │   └── app.css             # 全局样式(CSS变量系统)
        └── js/
            ├── config.js           # 游戏配置常量(含AdMob测试ID)
            ├── error-handler.js    # 全局错误处理与崩溃收集
            ├── i18n.js             # 国际化(中文/英文)
            ├── storage.js          # 存储管理模块
            ├── game-engine.js      # 游戏核心引擎
            ├── ad-manager.js       # 广告管理模块
            ├── ui-manager.js       # UI管理模块
            ├── shop.js             # 商店模块
            └── app.js              # 应用主入口
```

## 7. 模块职责说明

| 模块 | 文件 | 职责 |
|------|------|------|
| 配置中心 | config.js | AdMob ID、广告频率、配方/定价范围、天气系统、商店/升级/成就配置、游戏平衡参数 |
| 错误处理 | error-handler.js | 全局异常捕获、Promise拒绝处理、网络状态监控、存储配额检查、错误日志本地持久化 |
| 国际化 | i18n.js | 中英文翻译字典、系统语言自动检测、data-i18n属性自动翻译、语言切换持久化 |
| 存储管理 | storage.js | 游戏状态序列化/反序列化、深度合并(兼容旧存档)、存档CRUD |
| 游戏引擎 | game-engine.js | 天气生成(伪随机+季节周期)、配方评分、价格满意度、日销售模拟、声望计算、成就检查 |
| 广告管理 | ad-manager.js | AdMob初始化/事件监听、Banner常驻、Interstitial频率控制、Rewarded回调奖励兑现、模拟模式 |
| UI管理 | ui-manager.js | 状态栏/天气/配方/价格/库存/统计/成就更新、售卖动画、Toast/Modal、金币动画、振动反馈 |
| 商店 | shop.js | 原料购买/升级渲染、金币扣除/库存增加、指数成本增长、等级上限 |
| 主入口 | app.js | Cordova初始化、事件绑定、售卖流程控制、导航/广告触发、自动保存、后台/前台切换 |

## 8. 测试与质量保障

- `npm test` - 运行单元测试(GameConfig/StorageManager/GameEngine核心逻辑验证)
- `npm run lint` - 代码质量检查(TODO/debugger/alert检测、行长度、use strict)
