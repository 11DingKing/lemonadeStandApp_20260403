# 🍋 柠檬水小摊 (Lemonade Stand)

## How to Run

### 方式一：Docker 部署（推荐）

```bash
# 构建并启动
docker-compose up --build -d

# 访问下载页面
# http://localhost:8081
```

### 方式二：本地开发

```bash
# 1. 安装 Cordova CLI
npm install -g cordova@12

# 2. 进入项目目录
cd frontend-app

# 3. 安装依赖
npm install

# 4. 添加 Android 平台
cordova platform add android

# 5. 运行测试
npm test
npm run lint

# 6. 构建 APK
cordova build android

# APK 输出路径: platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

### 方式三：浏览器预览

```bash
cd frontend-app/www
# 使用任意静态服务器
npx serve .
# 或直接用浏览器打开 index.html
```

### 环境要求

- Node.js 18+
- Java JDK 17
- Android SDK (API 34)
- Cordova CLI 12

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| lemonade-stand-app | 8081 | 游戏入口页 + Web 版游戏 |

访问地址：
- 入口页（含 Web 游戏入口 + APK 构建说明）：http://localhost:8081
- Web 版游戏（直接进入）：http://localhost:8081/web/

> 注：Docker 容器仅提供 Web 版游戏预览。Android APK 需在本地安装 Android SDK 后通过 `cordova build android` 构建，详见入口页说明。

## 测试账号

本项目为单机游戏，无需账号登录。游戏数据通过 localStorage 自动保存。

## 题目内容

项目概述 

请你创建一个名为《柠檬水小摊》的Android手机APP。这是一个可以无限玩下去的单机放置类休闲游戏，玩家通过经营柠檬水摊位赚取金币并不断升级。核心要求是将之前设计的网页游戏完整改造为Android应用（APK格式），并预留位置整合AdMob移动广告以实现盈利。 

第一部分：APP基础框架与改造 

1. 开发框架选择：使用Apache Cordova（PhoneGap）框架。这样我们可以用HTML5、CSS3和JavaScript开发，然后打包成Android APK。请基于此框架搭建项目结构。 
2. 移动端适配改造： 
· 操作方式：将所有网页端的“滑块”控制，改为更适合触摸屏的“+”和“-”按钮，用于调整柠檬、糖、水、冰的配比。 
· 界面布局：采用适合手机竖屏的单列流式布局。顶部固定显示状态栏（金币、主要资源），中间为核心操作区（制作、定价），底部为导航和广告位。 
· 视觉与交互：所有按钮和可点击区域必须符合移动端规范，大小至少为48dp。考虑手机特性，可以增加振动反馈（例如成功售出时）。 

第二部分：AdMob广告位集成设计 

在APP中为以下三类AdMob广告预留接口与位置，确保UI设计时已为它们留出固定空间，避免广告加载时布局错位。 

1. 底部横幅广告（Banner Ad）： 
· 位置：固定在游戏主界面的最底部。 
· 行为：APP启动后即在主界面常驻显示。在切换不同子界面（如商店、统计）时依然保持。 
2. 激励视频广告（Rewarded Video Ad）： 
· 触发方式：在游戏中设计几个明确的入口按钮，例如： 
· “看广告，立即获得【100金币】！” 
· “看广告，启动【2分钟双倍销售】加速！” 
· “免费补充一次原料（柠檬/糖）！” 
· 流程：玩家点击后，弹出确认窗口说明“观看一段视频广告可获得XXX奖励”。确认后调用激励视频广告。 
3. 插页广告（Interstitial Ad）： 
· 触发时机：在玩家进行“自然间歇”操作时展示，例如： 
· 每次玩家从“商店升级”界面返回到主界面时。 
· 游戏每运行15-20分钟（现实时间）后，玩家首次进行界面切换时。 
· 频率控制：必须设计一个计时或计数器机制，防止广告出现过于频繁，影响体验。 

第三部分：实现步骤与核心逻辑 

1. Cordova项目初始化：创建标准的Cordova项目，添加Android平台。 
2. 集成AdMob插件：在项目中集成一个可靠的Cordova AdMob插件（例如 cordova-plugin-admob-free）。 
3. 广告初始化与调用逻辑： 
· 在APP启动时，初始化AdMob SDK，并立即加载横幅广告和预加载一个插页广告。 
· 在 deviceready 事件中设置广告。使用AdMob官方提供的测试广告ID进行开发，严禁使用真实ID测试。 
· 为每种广告类型（横幅、激励视频、插页）编写独立的显示与回调函数。例如，激励视频广告播放完毕的回调函数必须立即发放游戏内承诺的奖励。 
4. 游戏逻辑改造：将原网页游戏的循环逻辑（如自动销售、时间流逝）整合到Cordova项目中，并确保在APP转入手机后台时能正确暂停或进行简易计算。 
5. 持久化存储：使用 localStorage 或 Cordova 插件保存游戏进度，确保玩家关闭APP后数据不丢失。 

第四部分：注意事项与要求 

· 广告体验平衡：广告是辅助，不能破坏核心游戏体验。插页广告必须有合理间隔，激励广告必须“物有所值”。 
· 遵守政策：激励视频广告的奖励必须明确告知玩家，且100%兑现。不能设置误导或强制点击的按钮。 
· 测试阶段：所有开发与测试必须全程使用AdMob测试广告单元ID，直到最终发布前再替换为在AdMob后台申请的真实ID。 
· 最终输出：请生成完整的、可编译打包成Android APK的Cordova项目文件。并提供清晰的说明，指导如何将项目中的测试广告ID替换为真实ID，以及如何使用Cordova命令打包APK (cordova build android)。 

请按照以上提示，从零开始构建这个Android应用项目。重点在于搭建好集成了AdMob广告框架的Cordova项目骨架，并完成游戏核心逻辑的移动端适配。

---

## 项目介绍

《柠檬水小摊》是一款放置类休闲经营游戏，玩家扮演柠檬水摊主，通过调整配方、定价策略和升级摊位来赚取金币。

### 核心玩法

- 🧪 配方调整：根据天气调整柠檬、糖、水、冰的配比
- 💰 定价策略：在利润和销量之间找到平衡
- 🛒 商店系统：购买原料、升级摊位/招牌/设备/装饰
- 🌤️ 天气系统：6种天气类型，含季节周期，影响顾客需求和理想配方
- ⭐ 声望系统：好评提升声望，吸引更多顾客
- 🏆 成就系统：12个里程碑成就可解锁

### 广告集成

- 底部横幅广告：常驻显示
- 激励视频广告：看广告获得金币/双倍销售/免费原料
- 插页广告：商店返回时触发，有频率控制（15分钟间隔 + 3次导航计数）

### 技术栈

- Apache Cordova 12
- HTML5 + CSS3 + Vanilla JavaScript
- admob-plus-cordova（AdMob 广告）
- cordova-plugin-vibration（振动反馈）
- cordova-plugin-statusbar（状态栏控制）
- cordova-plugin-splashscreen（启动画面）
- localStorage（数据持久化）

### 工程特性

- 全局错误处理：未捕获异常、Promise拒绝、网络状态变化自动捕获并本地记录
- 国际化支持：中文/英文双语，系统语言自动检测，支持运行时切换
- 隐私合规：内置隐私政策和服务条款页面，符合 Google Play 上架要求
- 测试体系：单元测试（核心游戏逻辑验证）+ 代码质量检查（lint）
- 发布指南：完整的 AdMob ID 替换、APK 签名、Google Play 上架流程文档

### 项目结构

```
├── docker-compose.yml
├── .gitignore
├── README.md
├── label-00315.md
├── docs/
│   ├── project_design.md          # 项目设计文档
│   └── release-guide.md           # 发布指南
└── frontend-app/
    ├── Dockerfile
    ├── package.json
    ├── config.xml
    ├── res/icons/android/          # 应用图标
    ├── res/screens/android/        # 启动画面
    ├── tests/
    │   ├── run-tests.js            # 单元测试
    │   └── lint-check.js           # 代码质量检查
    └── www/
        ├── index.html
        ├── privacy.html            # 隐私政策
        ├── terms.html              # 服务条款
        ├── css/app.css
        └── js/
            ├── config.js           # 游戏配置(含AdMob测试ID)
            ├── error-handler.js    # 全局错误处理
            ├── i18n.js             # 国际化(中/英)
            ├── storage.js          # 存储管理
            ├── game-engine.js      # 游戏核心引擎
            ├── ad-manager.js       # 广告管理
            ├── ui-manager.js       # UI管理
            ├── shop.js             # 商店
            └── app.js              # 主入口
```

### 替换真实广告 ID

发布前需要将测试广告 ID 替换为真实 ID。编辑 `frontend-app/www/js/config.js`：

```javascript
// 将以下测试 ID 替换为你在 AdMob 后台申请的真实 ID
AD_APP_ID: 'ca-app-pub-YOUR_ID~YOUR_APP_ID',    // AdMob App ID
AD_BANNER_ID: 'ca-app-pub-YOUR_ID/XXXXX',       // 横幅广告
AD_INTERSTITIAL_ID: 'ca-app-pub-YOUR_ID/XXXXX', // 插页广告
AD_REWARDED_ID: 'ca-app-pub-YOUR_ID/XXXXX',     // 激励视频
```

同时更新 `frontend-app/config.xml` 中的 AdMob Application ID：

```xml
<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
           android:value="ca-app-pub-YOUR_REAL_APP_ID~XXXXXXXX" />
```

详细发布流程请参阅 [docs/release-guide.md](docs/release-guide.md)。

### 运行测试

```bash
cd frontend-app
npm test       # 单元测试
npm run lint   # 代码质量检查
```

label-00315
