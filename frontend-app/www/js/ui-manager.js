/**
 * UI 管理模块
 * 负责所有界面更新、Toast提示、模态框、动画效果
 */
'use strict';

var UIManager = (function() {
    var toastTimeout = null;

    /**
     * 更新顶部状态栏
     */
    function updateStatusBar(state) {
        setText('coins-display', formatNumber(state.coins));
        setText('day-display', state.day);
        setText('reputation-display', Math.round(state.reputation));
    }

    /**
     * 更新天气显示
     */
    function updateWeather(weather) {
        if (!weather) return;
        setText('weather-icon', weather.icon);
        setText('weather-text', weather.name + ' ' + weather.temp + '°C');
        setText('weather-hint', weather.hint);
    }

    /**
     * 更新配方显示
     */
    function updateRecipe(recipe) {
        setText('recipe-lemons', recipe.lemons);
        setText('recipe-sugar', recipe.sugar);
        setText('recipe-water', recipe.water);
        setText('recipe-ice', recipe.ice);
    }

    /**
     * 更新配方评分
     */
    function updateRecipeScore(score) {
        setText('recipe-score', GameEngine.getRecipeStars(score));
    }

    /**
     * 更新价格显示
     */
    function updatePrice(price) {
        setText('price-value', price.toFixed(2));
        setText('price-hint', GameEngine.getPriceHint(price));
    }

    /**
     * 更新库存显示
     */
    function updateInventory(inventory, maxCups) {
        setText('inv-lemons', inventory.lemons);
        setText('inv-sugar', inventory.sugar);
        setText('inv-ice', inventory.ice);
        setText('inv-cups', inventory.cups);
        setText('max-cups', maxCups);
    }

    /**
     * 更新统计页面
     */
    function updateStats(state) {
        setText('stat-days', state.stats.totalDays);
        setText('stat-income', '$' + formatNumber(state.stats.totalEarnings));
        setText('stat-sold', state.stats.totalSold + '杯');
        setText('stat-best', '$' + formatNumber(state.stats.bestDayIncome));
    }

    /**
     * 更新成就列表
     */
    function updateAchievements(unlockedIds) {
        var container = document.getElementById('achievements-list');
        if (!container) return;

        var html = '';
        var achievements = GameConfig.ACHIEVEMENTS;
        for (var i = 0; i < achievements.length; i++) {
            var ach = achievements[i];
            var unlocked = unlockedIds.indexOf(ach.id) !== -1;
            html += '<div class="achievement-item ' + (unlocked ? '' : 'locked') + '">' +
                '<span class="achievement-icon">' + ach.icon + '</span>' +
                '<div class="achievement-info">' +
                '<div class="achievement-name">' + ach.name + '</div>' +
                '<div class="achievement-desc">' + ach.desc + '</div>' +
                '</div>' +
                (unlocked ? '<span>✅</span>' : '<span>🔒</span>') +
                '</div>';
        }
        container.innerHTML = html;
    }

    /**
     * 显示售卖动画
     */
    function showSellingAnimation(results, onComplete) {
        showPage('selling');
        var progressBar = document.getElementById('selling-progress-bar');
        var statusText = document.getElementById('selling-status');
        var soldCount = document.getElementById('sold-count');
        var sellIncome = document.getElementById('sell-income');
        var customerFeed = document.getElementById('customer-feed');

        progressBar.style.width = '0%';
        soldCount.textContent = '0';
        sellIncome.textContent = '$0';
        customerFeed.innerHTML = '';

        var totalSteps = results.feedbacks.length;
        var currentStep = 0;
        var sold = 0;
        var income = 0;

        var interval = setInterval(function() {
            if (currentStep >= totalSteps) {
                clearInterval(interval);
                progressBar.style.width = '100%';
                statusText.textContent = '今日营业结束！';
                setTimeout(function() {
                    if (typeof onComplete === 'function') onComplete();
                }, 1000);
                return;
            }

            var feedback = results.feedbacks[currentStep];
            var progress = ((currentStep + 1) / totalSteps) * 100;
            progressBar.style.width = progress + '%';

            // 添加顾客反馈
            var msgDiv = document.createElement('div');
            msgDiv.className = 'customer-msg ' + feedback.type;
            msgDiv.innerHTML = '<span>👤</span><span>' + feedback.msg + '</span>';
            customerFeed.insertBefore(msgDiv, customerFeed.firstChild);

            // 更新计数
            if (feedback.type === 'positive' || feedback.type === 'neutral') {
                sold++;
                income += results.price || results.income / Math.max(1, results.actualBuyers);
            }
            soldCount.textContent = Math.min(sold, results.actualBuyers);
            sellIncome.textContent = '$' + formatNumber(Math.min(income, results.income));

            statusText.textContent = '顾客 ' + (currentStep + 1) + '/' + totalSteps;

            // 振动反馈
            vibrate(20);

            currentStep++;
        }, 600);
    }

    /**
     * 显示日结算
     */
    function showSummary(results) {
        showPage('summary');
        setText('summary-sold', results.actualBuyers + '杯');
        setText('summary-income', '$' + formatNumber(results.income));
        setText('summary-cost', '$' + formatNumber(results.cost));

        var profitEl = document.getElementById('summary-profit');
        profitEl.textContent = (results.profit >= 0 ? '+$' : '-$') + formatNumber(Math.abs(results.profit));
        profitEl.className = 'summary-val ' + (results.profit >= 0 ? 'text-success' : 'text-danger');

        setText('summary-satisfaction', results.satisfaction + '%');

        var repEl = document.getElementById('summary-reputation');
        repEl.textContent = (results.reputationChange >= 0 ? '+' : '') + results.reputationChange;
        repEl.className = 'summary-val ' + (results.reputationChange >= 0 ? 'text-success' : 'text-danger');
    }

    /**
     * 页面切换
     */
    function showPage(pageId) {
        var pages = document.querySelectorAll('.page');
        for (var i = 0; i < pages.length; i++) {
            pages[i].classList.remove('active');
        }
        var target = document.getElementById('page-' + pageId);
        if (target) {
            target.classList.add('active');
        }

        // 更新导航高亮
        var navItems = document.querySelectorAll('.nav-item');
        for (var j = 0; j < navItems.length; j++) {
            navItems[j].classList.remove('active');
            if (navItems[j].getAttribute('data-page') === pageId) {
                navItems[j].classList.add('active');
            }
        }
    }

    /**
     * Toast 提示
     */
    function showToast(message, type) {
        type = type || 'info';
        var container = document.getElementById('toast-container');
        var toast = document.createElement('div');
        toast.className = 'toast ' + type;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(function() {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 2500);
    }

    /**
     * 显示模态框
     */
    function showModal(title, body, actions) {
        var overlay = document.getElementById('modal-overlay');
        var content = document.getElementById('modal-content');

        var html = '<h3 class="modal-title">' + title + '</h3>' +
            '<div class="modal-body">' + body + '</div>' +
            '<div class="modal-actions">';

        if (actions && actions.length) {
            for (var i = 0; i < actions.length; i++) {
                var action = actions[i];
                var btnClass = action.primary ? 'btn-primary' : 'btn-secondary';
                html += '<button class="' + btnClass + '" data-modal-action="' + i + '">' +
                    action.text + '</button>';
            }
        }
        html += '</div>';
        content.innerHTML = html;
        overlay.style.display = 'flex';

        // 绑定按钮事件
        var buttons = content.querySelectorAll('[data-modal-action]');
        for (var j = 0; j < buttons.length; j++) {
            (function(idx) {
                buttons[idx].addEventListener('click', function() {
                    hideModal();
                    if (actions[idx] && typeof actions[idx].callback === 'function') {
                        actions[idx].callback();
                    }
                });
            })(j);
        }

        // 点击遮罩关闭
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) hideModal();
        });
    }

    /**
     * 隐藏模态框
     */
    function hideModal() {
        document.getElementById('modal-overlay').style.display = 'none';
    }

    /**
     * 金币飘动动画
     */
    function showCoinAnimation(x, y) {
        var coin = document.createElement('div');
        coin.className = 'coin-float';
        coin.textContent = '🪙';
        coin.style.left = (x || window.innerWidth / 2) + 'px';
        coin.style.top = (y || 100) + 'px';
        document.body.appendChild(coin);
        setTimeout(function() {
            if (coin.parentNode) coin.parentNode.removeChild(coin);
        }, 1000);
    }

    /**
     * 振动反馈
     */
    function vibrate(duration) {
        if (navigator.vibrate) {
            navigator.vibrate(duration || 30);
        }
    }

    // ========== 工具函数 ==========

    function setText(id, text) {
        var el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    function formatNumber(num) {
        if (typeof num !== 'number') return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num % 1 === 0 ? num.toString() : num.toFixed(2);
    }

    return {
        updateStatusBar: updateStatusBar,
        updateWeather: updateWeather,
        updateRecipe: updateRecipe,
        updateRecipeScore: updateRecipeScore,
        updatePrice: updatePrice,
        updateInventory: updateInventory,
        updateStats: updateStats,
        updateAchievements: updateAchievements,
        showSellingAnimation: showSellingAnimation,
        showSummary: showSummary,
        showPage: showPage,
        showToast: showToast,
        showModal: showModal,
        hideModal: hideModal,
        showCoinAnimation: showCoinAnimation,
        vibrate: vibrate,
        formatNumber: formatNumber
    };
})();
