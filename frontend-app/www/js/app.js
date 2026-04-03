/**
 * 应用主入口
 * 负责初始化、事件绑定、游戏主循环控制
 */
'use strict';

var App = (function() {
    var gameState = null;
    var isSelling = false;
    var previousPage = 'home';
    var autoSaveInterval = null;

    /**
     * 应用初始化
     */
    function init() {
        // 等待 Cordova 就绪
        document.addEventListener('deviceready', onDeviceReady, false);

        // 浏览器环境直接启动
        if (!window.cordova) {
            console.log('[App] 浏览器模式启动');
            setTimeout(onDeviceReady, 300);
        }
    }

    /**
     * 设备就绪回调
     */
    function onDeviceReady() {
        console.log('[App] 设备就绪，开始初始化');

        // 初始化全局错误处理
        ErrorHandler.init();

        // 初始化多语言
        I18n.init();

        // 加载存档
        gameState = StorageManager.load();

        // 初始化广告
        AdManager.init();

        // 生成今日天气
        var weather = GameEngine.generateWeather(gameState.day);

        // 初始化 UI
        refreshUI();
        UIManager.updateWeather(weather);
        ShopManager.render(gameState);
        UIManager.updateAchievements(gameState.achievements);

        // 绑定事件
        bindEvents();

        // 显示横幅广告
        AdManager.showBanner();

        // 自动保存（每30秒）
        autoSaveInterval = setInterval(function() {
            StorageManager.save(gameState);
        }, 30000);

        // 隐藏启动画面
        hideSplash();

        // 处理后台/前台切换
        document.addEventListener('pause', onPause, false);
        document.addEventListener('resume', onResume, false);

        console.log('[App] 初始化完成，第' + gameState.day + '天');
    }

    /**
     * 隐藏启动画面
     */
    function hideSplash() {
        var splash = document.getElementById('splash-screen');
        var app = document.getElementById('app');
        if (splash) {
            splash.classList.add('fade-out');
            setTimeout(function() {
                splash.style.display = 'none';
            }, 500);
        }
        if (app) {
            app.style.display = 'flex';
        }
    }

    /**
     * 绑定所有事件
     */
    function bindEvents() {
        // 配方调整按钮
        var adjustBtns = document.querySelectorAll('.btn-adjust[data-ingredient]');
        for (var i = 0; i < adjustBtns.length; i++) {
            adjustBtns[i].addEventListener('click', onRecipeAdjust);
        }

        // 价格调整
        document.getElementById('price-decrease').addEventListener('click', function() {
            adjustPrice(-GameConfig.PRICE_STEP);
        });
        document.getElementById('price-increase').addEventListener('click', function() {
            adjustPrice(GameConfig.PRICE_STEP);
        });

        // 开始售卖
        document.getElementById('btn-start-selling').addEventListener('click', startSelling);

        // 下一天
        document.getElementById('btn-next-day').addEventListener('click', nextDay);

        // 底部导航
        var navItems = document.querySelectorAll('.nav-item');
        for (var j = 0; j < navItems.length; j++) {
            navItems[j].addEventListener('click', onNavClick);
        }

        // 广告奖励按钮
        document.getElementById('btn-reward-coins').addEventListener('click', function() {
            showRewardConfirm('coins');
        });
        document.getElementById('btn-reward-boost').addEventListener('click', function() {
            showRewardConfirm('boost');
        });
        document.getElementById('btn-reward-supply').addEventListener('click', function() {
            showRewardConfirm('supply');
        });
    }

    /**
     * 配方调整处理
     */
    function onRecipeAdjust(e) {
        var btn = e.currentTarget;
        var ingredient = btn.getAttribute('data-ingredient');
        var action = btn.getAttribute('data-action');

        if (!ingredient || !action) return;

        var current = gameState.recipe[ingredient];
        var max = GameConfig.RECIPE_MAX[ingredient] || 12;

        if (action === 'increase' && current < max) {
            gameState.recipe[ingredient] = current + 1;
        } else if (action === 'decrease' && current > GameConfig.RECIPE_MIN) {
            gameState.recipe[ingredient] = current - 1;
        } else {
            return;
        }

        UIManager.vibrate(15);
        updateRecipeUI();
    }

    /**
     * 更新配方相关 UI
     */
    function updateRecipeUI() {
        UIManager.updateRecipe(gameState.recipe);
        var score = GameEngine.calculateRecipeScore(gameState.recipe);
        UIManager.updateRecipeScore(score);
        var maxCups = GameEngine.calculateMaxCups(
            gameState.recipe, gameState.inventory, gameState.upgrades.equipment
        );
        UIManager.updateInventory(gameState.inventory, maxCups);
    }

    /**
     * 价格调整
     */
    function adjustPrice(delta) {
        var newPrice = gameState.price + delta;
        newPrice = Math.round(newPrice * 100) / 100;
        newPrice = Math.max(GameConfig.PRICE_MIN, Math.min(GameConfig.PRICE_MAX, newPrice));
        gameState.price = newPrice;
        UIManager.updatePrice(newPrice);
        UIManager.vibrate(15);
    }

    /**
     * 开始售卖
     */
    function startSelling() {
        if (isSelling) return;

        // 检查库存
        var maxCups = GameEngine.calculateMaxCups(
            gameState.recipe, gameState.inventory, gameState.upgrades.equipment
        );
        if (maxCups <= 0) {
            UIManager.showToast('库存不足，请先购买原料！', 'error');
            return;
        }

        // 检查配方是否合理
        var totalIngredients = gameState.recipe.lemons + gameState.recipe.sugar +
            gameState.recipe.water + gameState.recipe.ice;
        if (totalIngredients === 0) {
            UIManager.showToast('请先调整配方！', 'warning');
            return;
        }

        isSelling = true;
        var btn = document.getElementById('btn-start-selling');
        btn.disabled = true;
        btn.classList.add('loading');

        console.log('[App] 开始第' + gameState.day + '天的营业');

        // 模拟销售
        var results = GameEngine.simulateDay(gameState);
        results.price = gameState.price;

        // 显示售卖动画
        UIManager.showSellingAnimation(results, function() {
            // 动画结束，应用结果
            gameState = GameEngine.applyResults(gameState, results);

            // 检查成就
            var newAchievements = GameEngine.checkAchievements(gameState);
            for (var i = 0; i < newAchievements.length; i++) {
                UIManager.showToast(
                    '🏆 成就解锁: ' + newAchievements[i].name,
                    'reward'
                );
            }

            // 保存
            StorageManager.save(gameState);

            // 显示结算
            UIManager.showSummary(results);

            isSelling = false;
            btn.disabled = false;
            btn.classList.remove('loading');
        });
    }

    /**
     * 进入下一天
     */
    function nextDay() {
        // 生成新天气
        var weather = GameEngine.generateWeather(gameState.day);
        UIManager.updateWeather(weather);

        // 刷新 UI
        refreshUI();
        ShopManager.render(gameState);
        UIManager.updateAchievements(gameState.achievements);

        // 回到主页
        UIManager.showPage('home');

        // 保存
        StorageManager.save(gameState);

        UIManager.showToast('第 ' + gameState.day + ' 天开始了！', 'info');

        console.log('[App] 进入第' + gameState.day + '天');
    }

    /**
     * 导航点击
     */
    function onNavClick(e) {
        if (isSelling) return;

        var page = e.currentTarget.getAttribute('data-page');
        if (!page) return;

        var fromPage = previousPage;
        previousPage = page;

        // 从商店返回时尝试显示插页广告
        if (fromPage === 'shop' && page === 'home') {
            AdManager.tryShowInterstitial(false);
        }

        AdManager.recordNavigation();

        UIManager.showPage(page);

        // 切换到商店时刷新
        if (page === 'shop') {
            ShopManager.render(gameState);
        }
        // 切换到统计时刷新
        if (page === 'stats') {
            UIManager.updateStats(gameState);
            UIManager.updateAchievements(gameState.achievements);
        }
    }

    /**
     * 显示激励广告确认框
     */
    function showRewardConfirm(type) {
        var title, body, rewardFn;

        switch (type) {
            case 'coins':
                title = '🪙 获取金币';
                body = '观看一段视频广告，立即获得 <strong>' + GameConfig.REWARD_COINS + ' 金币</strong>！';
                rewardFn = function() {
                    gameState.coins += GameConfig.REWARD_COINS;
                    UIManager.showToast('+' + GameConfig.REWARD_COINS + ' 金币！', 'reward');
                    UIManager.showCoinAnimation();
                    refreshUI();
                    StorageManager.save(gameState);
                    console.log('[App] 广告奖励: +' + GameConfig.REWARD_COINS + '金币');
                };
                break;
            case 'boost':
                title = '⚡ 双倍销售';
                body = '观看一段视频广告，启动 <strong>2分钟双倍销售</strong> 加速！';
                rewardFn = function() {
                    gameState.boostEndTime = Date.now() + GameConfig.REWARD_BOOST_DURATION;
                    UIManager.showToast('双倍销售已激活！', 'reward');
                    refreshUI();
                    StorageManager.save(gameState);
                    console.log('[App] 广告奖励: 双倍销售激活');
                };
                break;
            case 'supply':
                title = '📦 免费原料';
                body = '观看一段视频广告，免费补充一次原料（柠檬、糖、冰各 <strong>' +
                    GameConfig.REWARD_SUPPLY_AMOUNT + '</strong> 个）！';
                rewardFn = function() {
                    var amt = GameConfig.REWARD_SUPPLY_AMOUNT;
                    gameState.inventory.lemons += amt;
                    gameState.inventory.sugar += amt;
                    gameState.inventory.ice += amt;
                    UIManager.showToast('原料已补充！', 'reward');
                    refreshUI();
                    StorageManager.save(gameState);
                    console.log('[App] 广告奖励: 原料补充');
                };
                break;
            default:
                return;
        }

        UIManager.showModal(title, body, [
            { text: '取消', primary: false, callback: function() {} },
            {
                text: '观看广告',
                primary: true,
                callback: function() {
                    AdManager.showRewarded(rewardFn, function(err) {
                        UIManager.showToast(err || '广告暂不可用', 'error');
                    });
                }
            }
        ]);
    }

    /**
     * 刷新所有 UI
     */
    function refreshUI() {
        UIManager.updateStatusBar(gameState);
        UIManager.updateRecipe(gameState.recipe);
        UIManager.updatePrice(gameState.price);

        var score = GameEngine.calculateRecipeScore(gameState.recipe);
        UIManager.updateRecipeScore(score);

        var maxCups = GameEngine.calculateMaxCups(
            gameState.recipe, gameState.inventory, gameState.upgrades.equipment
        );
        UIManager.updateInventory(gameState.inventory, maxCups);
    }

    /**
     * APP 进入后台
     */
    function onPause() {
        console.log('[App] 进入后台，保存游戏');
        StorageManager.save(gameState);
        if (autoSaveInterval) {
            clearInterval(autoSaveInterval);
            autoSaveInterval = null;
        }
    }

    /**
     * APP 恢复前台
     */
    function onResume() {
        console.log('[App] 恢复前台');
        // 重启自动保存
        if (!autoSaveInterval) {
            autoSaveInterval = setInterval(function() {
                StorageManager.save(gameState);
            }, 30000);
        }
    }

    /**
     * 获取当前游戏状态（供其他模块使用）
     */
    function getState() {
        return gameState;
    }

    /**
     * 设置游戏状态（供其他模块使用）
     */
    function setState(newState) {
        gameState = newState;
    }

    return {
        init: init,
        getState: getState,
        setState: setState,
        refreshUI: refreshUI
    };
})();

// 启动应用
App.init();
