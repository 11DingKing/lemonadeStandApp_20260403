# 轻量级部署 - Nginx serve Web 版游戏
# 支持 ARM64 和 AMD64 架构
# APK 需本地构建：cd frontend-app && cordova build android
FROM nginx:1.25-alpine

COPY www/ /usr/share/nginx/html/web/

RUN cat > /usr/share/nginx/html/index.html << 'HTMLEOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>柠檬水小摊</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#FFF8E1;padding:24px}
.card{background:#fff;padding:40px 32px;border-radius:16px;box-shadow:0 4px 16px rgba(0,0,0,0.1);text-align:center;max-width:440px;width:100%}
.icon{font-size:80px;margin-bottom:16px;animation:bounce 2s ease infinite}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
h1{color:#FF9800;margin-bottom:8px;font-size:28px}
.desc{color:#666;margin-bottom:28px;font-size:15px;line-height:1.6}
.btn{display:block;padding:16px 32px;background:linear-gradient(135deg,#4CAF50,#388E3C);color:#fff;text-decoration:none;border-radius:12px;font-weight:bold;font-size:18px;transition:all 0.2s;width:100%;text-align:center;box-shadow:0 4px 12px rgba(76,175,80,0.3)}
.btn:hover{transform:scale(1.03);filter:brightness(1.05)}
.divider{display:flex;align-items:center;gap:12px;margin:24px 0 16px;color:#bbb;font-size:13px}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:#e0e0e0}
.apk-info{padding:16px;background:#FFF8E1;border-radius:10px;text-align:left;font-size:13px;color:#5D4037;line-height:1.8}
.apk-info strong{font-size:14px;display:block;margin-bottom:6px}
.apk-info code{background:#FFECB3;padding:2px 6px;border-radius:4px;font-size:11px;word-break:break-all}
.apk-info ol{padding-left:18px;margin:4px 0 0}
.apk-info li{margin-bottom:4px}
.apk-note{margin-top:10px;padding:10px 12px;background:#E3F2FD;border-radius:6px;font-size:12px;color:#1565C0;line-height:1.5}
.features{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:20px}
.feature{padding:10px;background:#FFF8E1;border-radius:8px;font-size:12px;color:#795548;line-height:1.4}
.feature span{font-size:18px;display:block;margin-bottom:2px}
.links{margin-top:16px;display:flex;justify-content:center;gap:16px;font-size:12px}
.links a{color:#2196F3;text-decoration:none}
.links a:hover{text-decoration:underline}
</style>
</head>
<body>
<div class="card">
<div class="icon">🍋</div>
<h1>柠檬水小摊</h1>
<p class="desc">放置类柠檬水经营休闲游戏<br>调配方 · 定价格 · 赚金币 · 升级摊位</p>

<a href="/web/" class="btn">🎮 开始游戏（Web版）</a>

<div class="divider">📱 Android APK</div>

<div class="apk-info">
<strong>本项目为 Cordova 混合应用，APK 需在本地环境构建：</strong>
<ol>
<li>安装环境：Node.js 18+、JDK 17、Android SDK (API 34)</li>
<li>安装 Cordova：<code>npm install -g cordova@12</code></li>
<li>进入项目目录：<code>cd frontend-app</code></li>
<li>安装依赖：<code>npm install</code></li>
<li>添加 Android 平台：<code>cordova platform add android</code></li>
<li>构建 Debug APK：<code>cordova build android</code></li>
<li>产物路径：<code>platforms/android/app/build/outputs/apk/debug/app-debug.apk</code></li>
</ol>
<div class="apk-note">
💡 Docker 内不包含 Android SDK（约 3GB），因此 APK 构建需在宿主机完成。<br>
Web 版功能与 APK 版完全一致，可直接在浏览器中体验完整游戏。
</div>
</div>

<div class="features">
<div class="feature"><span>🧪</span>配方调整</div>
<div class="feature"><span>🌤️</span>天气系统</div>
<div class="feature"><span>🛒</span>商店升级</div>
<div class="feature"><span>🏆</span>成就系统</div>
</div>

<div class="links">
<a href="/web/privacy.html">隐私政策</a>
<a href="/web/terms.html">服务条款</a>
</div>
</div>
</body>
</html>
HTMLEOF

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
