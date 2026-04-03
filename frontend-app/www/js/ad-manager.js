/**
 * 广告管理模块
 * 封装 AdMob 广告的初始化、展示、回调逻辑
 * 兼容 admob-plus-cordova 插件 (替代已废弃的 admob-free)
 * 包含频率控制、奖励发放、网络异常处理
 */
'use strict';

var AdManager = (function() {
    var initialized = false;
    var bannerVisible = false;
    var interstitialReady = false;
    var rewardedReady = false;

    // 广告实例 (admob-plus)
    var bannerAd = null;
    var interstitialAd = null;
    var rewardedAd = null;

    // 频率控制
    var lastInterstitialTime = 0;
    var navCountSinceLastAd = 0;

    // 回调
    var rewardCallback = null;

    // 重试配置
    var MAX_RETRY = 3;
    var RETRY_DELAY = 5000;

    /**
     * 初始化广告系统
     * 在 deviceready 事件后调用
     * 兼容 admob-plus-cordova 和 admob-free 两种插件
     */
    function init() {
        // 检查网络状态
        if (!isNetworkAvailable()) {
            console.warn('[AdManager] 无网络连接，广告系统延迟初始化');
            document.addEventListener('online', function onOnline() {
                document.removeEventListener('online', onOnline);
                console.log('[AdManager] 网络恢复，初始化广告');
                init();
            });
            return;
        }

        // 优先使用 admob-plus
        if (typeof admob !== 'undefined' && admob.BannerAd) {
            initAdmobPlus();
            return;
        }

        // 回退到 admob-free
        if (typeof admob !== 'undefined' || typeof AdMob !== 'undefined') {
            initAdmobFree();
            return;
        }

        console.warn('[AdManager] AdMob 插件未加载，使用模拟模式');
        initialized = false;
    }

    /**
     * 使用 admob-plus-cordova 初始化
     */
    function initAdmobPlus() {
        try {
            admob.start().then(function() {
                console.log('[AdManager] admob-plus SDK 初始化完成');

                // 创建横幅广告
                bannerAd = new admob.BannerAd({
                    adUnitId: GameConfig.AD_BANNER_ID
                });

                // 创建插页广告
                interstitialAd = new admob.InterstitialAd({
                    adUnitId: GameConfig.AD_INTERSTITIAL_ID
                });

                // 创建激励视频广告
                rewardedAd = new admob.RewardedAd({
                    adUnitId: GameConfig.AD_REWARDED_ID
                });

                // 注册事件
                registerAdmobPlusEvents();

                // 预加载
                loadBannerPlus();
                loadInterstitialPlus(0);
                loadRewardedPlus(0);

                initialized = true;
                console.log('[AdManager] admob-plus 广告系统就绪');
            }).catch(function(err) {
                console.error('[AdManager] admob-plus 初始化失败:', err);
                ErrorHandler.log('ad_init_fail', err);
            });
        } catch (e) {
            console.error('[AdManager] admob-plus 初始化异常:', e);
            ErrorHandler.log('ad_init_exception', e);
        }
    }

    /**
     * 注册 admob-plus 事件
     */
    function registerAdmobPlusEvents() {
        document.addEventListener('admob.ad.load', function(evt) {
            console.log('[AdManager] 广告加载成功:', evt.ad && evt.ad.constructor && evt.ad.constructor.name);
        });

        document.addEventListener('admob.ad.loadfail', function(evt) {
            console.warn('[AdManager] 广告加载失败:', evt.error);
            ErrorHandler.log('ad_load_fail', evt.error);
        });

        document.addEventListener('admob.ad.dismiss', function(evt) {
            // 插页或激励关闭后重新加载
            if (interstitialAd) {
                interstitialReady = false;
                loadInterstitialPlus(0);
            }
            if (rewardedAd) {
                rewardedReady = false;
                loadRewardedPlus(0);
            }
        });

        document.addEventListener('admob.rewarded.reward', function(evt) {
            console.log('[AdManager] 激励视频奖励触发:', evt.reward);
            if (typeof rewardCallback === 'function') {
                rewardCallback();
                rewardCallback = null;
            }
        });
    }

    /**
     * 加载横幅广告 (admob-plus)
     */
    function loadBannerPlus() {
        if (!bannerAd) return;
        bannerAd.show().then(function() {
            bannerVisible = true;
            console.log('[AdManager] Banner 显示成功');
        }).catch(function(err) {
            console.warn('[AdManager] Banner 显示失败:', err);
        });
    }

    /**
     * 加载插页广告 (admob-plus) 带重试
     */
    function loadInterstitialPlus(retryCount) {
        if (!interstitialAd || retryCount >= MAX_RETRY) return;
        interstitialAd.load().then(function() {
            interstitialReady = true;
            console.log('[AdManager] Interstitial 加载成功');
        }).catch(function(err) {
            console.warn('[AdManager] Interstitial 加载失败 (尝试 ' + (retryCount + 1) + '):', err);
            setTimeout(function() {
                loadInterstitialPlus(retryCount + 1);
            }, RETRY_DELAY * (retryCount + 1));
        });
    }

    /**
     * 加载激励视频 (admob-plus) 带重试
     */
    function loadRewardedPlus(retryCount) {
        if (!rewardedAd || retryCount >= MAX_RETRY) return;
        rewardedAd.load().then(function() {
            rewardedReady = true;
            console.log('[AdManager] Rewarded 加载成功');
        }).catch(function(err) {
            console.warn('[AdManager] Rewarded 加载失败 (尝试 ' + (retryCount + 1) + '):', err);
            setTimeout(function() {
                loadRewardedPlus(retryCount + 1);
            }, RETRY_DELAY * (retryCount + 1));
        });
    }

    /**
     * 回退：使用 admob-free 初始化
     */
    function initAdmobFree() {
        var admobPlugin = window.admob || window.AdMob;
        if (!admobPlugin) return;

        try {
            admobPlugin.banner.config({
                id: GameConfig.AD_BANNER_ID,
                isTesting: true,
                autoShow: false,
                overlap: false,
                size: 'SMART_BANNER'
            });
            admobPlugin.interstitial.config({
                id: GameConfig.AD_INTERSTITIAL_ID,
                isTesting: true,
                autoShow: false
            });
            admobPlugin.rewardvideo.config({
                id: GameConfig.AD_REWARDED_ID,
                isTesting: true,
                autoShow: false
            });

            registerAdmobFreeEvents(admobPlugin);

            admobPlugin.banner.prepare();
            admobPlugin.interstitial.prepare();
            admobPlugin.rewardvideo.prepare();

            initialized = true;
            console.log('[AdManager] admob-free 广告系统就绪');
        } catch (e) {
            console.error('[AdManager] admob-free 初始化失败:', e);
            ErrorHandler.log('ad_init_free_fail', e);
        }
    }

    /**
     * 注册 admob-free 事件
     */
    function registerAdmobFreeEvents(admobPlugin) {
        document.addEventListener('admob.banner.events.LOAD', function() {
            console.log('[AdManager] Banner 加载成功');
        });
        document.addEventListener('admob.banner.events.LOAD_FAIL', function(e) {
            console.warn('[AdManager] Banner 加载失败:', e);
        });
        document.addEventListener('admob.interstitial.events.LOAD', function() {
            interstitialReady = true;
        });
        document.addEventListener('admob.interstitial.events.LOAD_FAIL', function() {
            interstitialReady = false;
        });
        document.addEventListener('admob.interstitial.events.CLOSE', function() {
            interstitialReady = false;
            setTimeout(function() {
                try { admobPlugin.interstitial.prepare(); } catch(e) {}
            }, 1000);
        });
        document.addEventListener('admob.rewardvideo.events.LOAD', function() {
            rewardedReady = true;
        });
        document.addEventListener('admob.rewardvideo.events.LOAD_FAIL', function() {
            rewardedReady = false;
        });
        document.addEventListener('admob.rewardvideo.events.REWARD', function() {
            if (typeof rewardCallback === 'function') {
                rewardCallback();
                rewardCallback = null;
            }
        });
        document.addEventListener('admob.rewardvideo.events.CLOSE', function() {
            rewardedReady = false;
            setTimeout(function() {
                try { admobPlugin.rewardvideo.prepare(); } catch(e) {}
            }, 1000);
        });
    }

    /**
     * 显示底部横幅广告
     */
    function showBanner() {
        if (!initialized) {
            console.log('[AdManager] 模拟模式：显示 Banner');
            var el = document.getElementById('ad-banner-space');
            if (el) el.innerHTML = '<span class="ad-placeholder-text">📢 广告位 (测试模式)</span>';
            return;
        }

        // admob-plus 模式下 banner 在 init 时已 show
        if (bannerAd) return;

        // admob-free 模式
        try {
            var admobPlugin = window.admob || window.AdMob;
            if (admobPlugin) {
                admobPlugin.banner.show();
                bannerVisible = true;
            }
        } catch (e) {
            console.error('[AdManager] 显示 Banner 失败:', e);
        }
    }

    /**
     * 隐藏横幅广告
     */
    function hideBanner() {
        if (!initialized) return;
        try {
            if (bannerAd) {
                bannerAd.hide();
            } else {
                var admobPlugin = window.admob || window.AdMob;
                if (admobPlugin) admobPlugin.banner.hide();
            }
            bannerVisible = false;
        } catch (e) {
            console.error('[AdManager] 隐藏 Banner 失败:', e);
        }
    }

    /**
     * 尝试显示插页广告（含频率控制）
     */
    function tryShowInterstitial(force) {
        var now = Date.now();
        navCountSinceLastAd++;

        if (!force) {
            var timeSinceLast = now - lastInterstitialTime;
            if (timeSinceLast < GameConfig.INTERSTITIAL_MIN_INTERVAL) {
                return false;
            }
            if (navCountSinceLastAd < GameConfig.INTERSTITIAL_NAV_COUNT) {
                return false;
            }
        }

        if (!initialized) {
            lastInterstitialTime = now;
            navCountSinceLastAd = 0;
            return true;
        }

        if (!interstitialReady) return false;

        try {
            if (interstitialAd) {
                interstitialAd.show();
            } else {
                var admobPlugin = window.admob || window.AdMob;
                if (admobPlugin) admobPlugin.interstitial.show();
            }
            lastInterstitialTime = now;
            navCountSinceLastAd = 0;
            return true;
        } catch (e) {
            console.error('[AdManager] 显示 Interstitial 失败:', e);
            return false;
        }
    }

    /**
     * 显示激励视频广告
     */
    function showRewarded(onReward, onFail) {
        if (!initialized) {
            console.log('[AdManager] 模拟模式：激励视频奖励');
            if (typeof onReward === 'function') {
                setTimeout(onReward, 500);
            }
            return;
        }

        if (!isNetworkAvailable()) {
            if (typeof onFail === 'function') {
                onFail('网络不可用，请检查网络连接');
            }
            return;
        }

        if (!rewardedReady) {
            if (typeof onFail === 'function') {
                onFail('广告暂未准备好，请稍后再试');
            }
            return;
        }

        rewardCallback = onReward;
        try {
            if (rewardedAd) {
                rewardedAd.show();
            } else {
                var admobPlugin = window.admob || window.AdMob;
                if (admobPlugin) admobPlugin.rewardvideo.show();
            }
        } catch (e) {
            console.error('[AdManager] 显示 Rewarded Video 失败:', e);
            rewardCallback = null;
            if (typeof onFail === 'function') {
                onFail('广告播放失败，请稍后再试');
            }
        }
    }

    /**
     * 记录导航事件
     */
    function recordNavigation() {
        navCountSinceLastAd++;
    }

    /**
     * 检查网络是否可用
     */
    function isNetworkAvailable() {
        try {
            if (navigator.connection && typeof Connection !== 'undefined') {
                return navigator.connection.type !== 'none' &&
                       navigator.connection.type !== Connection.NONE;
            }
        } catch (e) {
            // Connection 未定义（浏览器环境），忽略
        }
        return navigator.onLine !== false;
    }

    /**
     * 获取广告状态
     */
    function getStatus() {
        return {
            initialized: initialized,
            bannerVisible: bannerVisible,
            interstitialReady: interstitialReady,
            rewardedReady: rewardedReady,
            networkAvailable: isNetworkAvailable()
        };
    }

    return {
        init: init,
        showBanner: showBanner,
        hideBanner: hideBanner,
        tryShowInterstitial: tryShowInterstitial,
        showRewarded: showRewarded,
        recordNavigation: recordNavigation,
        getStatus: getStatus,
        isNetworkAvailable: isNetworkAvailable
    };
})();
