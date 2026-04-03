# 发布指南 - 柠檬水小摊

## 一、发布前准备清单

### 1.1 替换广告 ID

编辑 `frontend-app/www/js/config.js`，将测试 ID 替换为真实 ID：

```javascript
// 在 AdMob 后台 (https://admob.google.com) 创建广告单元后获取
AD_BANNER_ID: 'ca-app-pub-YOUR_ID/BANNER_ID',
AD_INTERSTITIAL_ID: 'ca-app-pub-YOUR_ID/INTERSTITIAL_ID',
AD_REWARDED_ID: 'ca-app-pub-YOUR_ID/REWARDED_ID',
```

同时更新 `frontend-app/config.xml` 中的 AdMob Application ID：

```xml
<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
           android:value="ca-app-pub-YOUR_REAL_APP_ID~XXXXXXXX" />
```

### 1.2 替换应用图标

使用 [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html) 生成图标，替换 `res/icons/android/` 下的文件。

### 1.3 更新应用信息

编辑 `config.xml`：
- `widget id` - 应用包名
- `version` - 版本号
- `name` - 应用名称
- `description` - 应用描述
- `author` - 开发者信息

### 1.4 更新隐私政策

编辑 `www/privacy.html` 和 `www/terms.html`，确保内容符合实际情况。

## 二、构建 Release APK

### 2.1 生成签名密钥（首次）

```bash
keytool -genkey -v \
  -keystore lemonade-release.keystore \
  -alias lemonade \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

> 妥善保管 keystore 文件和密码，丢失后无法更新应用。

### 2.2 构建

```bash
cd frontend-app
cordova build android --release
```

### 2.3 签名

```bash
jarsigner -verbose \
  -sigalg SHA256withRSA \
  -digestalg SHA-256 \
  -keystore lemonade-release.keystore \
  platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk \
  lemonade
```

### 2.4 对齐优化

```bash
zipalign -v 4 \
  platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk \
  lemonade-stand-release.apk
```

### 2.5 验证签名

```bash
apksigner verify --verbose lemonade-stand-release.apk
```

## 三、发布到 Google Play

### 3.1 创建开发者账号

前往 [Google Play Console](https://play.google.com/console) 注册（一次性费用 $25）。

### 3.2 创建应用

1. 点击"创建应用"
2. 填写应用名称、默认语言、应用类型（游戏）、免费/付费
3. 完成内容声明

### 3.3 商品详情

- 应用名称：柠檬水小摊
- 简短说明（80字以内）
- 完整说明（4000字以内）
- 截图：至少 2 张手机截图（推荐 1080x1920）
- 高分辨率图标：512x512 PNG
- 置顶大图：1024x500 PNG

### 3.4 内容分级

完成 IARC 内容分级问卷。本游戏预期分级：适合所有人 (Everyone)。

### 3.5 广告声明

在"应用内容"中声明应用包含广告。

### 3.6 隐私政策

提供隐私政策 URL（可托管在 GitHub Pages 等平台）。

### 3.7 上传 APK/AAB

推荐使用 Android App Bundle (AAB) 格式：

```bash
cordova build android --release -- --packageType=bundle
```

上传到 Google Play Console 的"正式版"轨道。

### 3.8 审核

提交后等待 Google 审核（通常 1-7 天）。

## 四、发布后维护

- 监控 AdMob 收入和 eCPM
- 关注 Google Play Console 的崩溃报告
- 定期更新 Cordova 和插件版本
- 根据用户反馈优化游戏平衡性
