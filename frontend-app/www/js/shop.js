/**
 * 商店模块
 * 负责原料购买和摊位升级的渲染与交互
 */
'use strict';

var ShopManager = (function() {

    /**
     * 渲染商店页面
     */
    function render(state) {
        renderSupplies(state);
        renderUpgrades(state);
    }

    /**
     * 渲染原料商店
     */
    function renderSupplies(state) {
        var container = document.getElementById('supply-shop');
        if (!container) return;

        var html = '';
        var supplies = GameConfig.SUPPLIES;

        for (var i = 0; i < supplies.length; i++) {
            var item = supplies[i];
            var currentStock = state.inventory[item.id] || 0;
            var canAfford = state.coins >= item.basePrice;

            html += '<div class="shop-item">' +
                '<span class="shop-item-icon">' + item.icon + '</span>' +
                '<div class="shop-item-info">' +
                '<div class="shop-item-name">' + item.name + ' x' + item.amount + '</div>' +
                '<div class="shop-item-desc">库存: ' + currentStock + '</div>' +
                '</div>' +
                '<button class="btn-buy" data-buy-supply="' + item.id + '"' +
                (canAfford ? '' : ' disabled') + '>' +
                '$' + item.basePrice +
                '</button>' +
                '</div>';
        }
        container.innerHTML = html;

        // 绑定购买事件
        var buttons = container.querySelectorAll('[data-buy-supply]');
        for (var j = 0; j < buttons.length; j++) {
            buttons[j].addEventListener('click', function() {
                var supplyId = this.getAttribute('data-buy-supply');
                buySupply(supplyId);
            });
        }
    }

    /**
     * 渲染升级商店
     */
    function renderUpgrades(state) {
        var container = document.getElementById('upgrade-shop');
        if (!container) return;

        var html = '';
        var upgrades = GameConfig.UPGRADES;

        for (var i = 0; i < upgrades.length; i++) {
            var item = upgrades[i];
            var currentLevel = state.upgrades[item.id] || 0;
            var isMaxed = currentLevel >= item.maxLevel;
            var cost = isMaxed ? 0 : Math.round(item.baseCost * Math.pow(item.costMultiplier, currentLevel));
            var canAfford = !isMaxed && state.coins >= cost;

            html += '<div class="shop-item">' +
                '<span class="shop-item-icon">' + item.icon + '</span>' +
                '<div class="shop-item-info">' +
                '<div class="shop-item-name">' + item.name + '</div>' +
                '<div class="shop-item-desc">' + item.desc + '</div>' +
                '<div class="shop-item-level">Lv.' + currentLevel + '/' + item.maxLevel + '</div>' +
                '</div>' +
                '<button class="btn-buy" data-buy-upgrade="' + item.id + '"' +
                (canAfford ? '' : ' disabled') + '>' +
                (isMaxed ? 'MAX' : '$' + cost) +
                '</button>' +
                '</div>';
        }
        container.innerHTML = html;

        // 绑定升级事件
        var buttons = container.querySelectorAll('[data-buy-upgrade]');
        for (var j = 0; j < buttons.length; j++) {
            buttons[j].addEventListener('click', function() {
                var upgradeId = this.getAttribute('data-buy-upgrade');
                buyUpgrade(upgradeId);
            });
        }
    }

    /**
     * 购买原料
     */
    function buySupply(supplyId) {
        var state = App.getState();
        var supply = null;
        for (var i = 0; i < GameConfig.SUPPLIES.length; i++) {
            if (GameConfig.SUPPLIES[i].id === supplyId) {
                supply = GameConfig.SUPPLIES[i];
                break;
            }
        }
        if (!supply) return;

        if (state.coins < supply.basePrice) {
            UIManager.showToast('金币不足！', 'error');
            return;
        }

        state.coins = Math.round((state.coins - supply.basePrice) * 100) / 100;
        state.inventory[supplyId] = (state.inventory[supplyId] || 0) + supply.amount;

        UIManager.showToast('购买了 ' + supply.name + ' x' + supply.amount, 'success');
        UIManager.vibrate(30);

        App.setState(state);
        App.refreshUI();
        render(state);

        console.log('[Shop] 购买原料:', supplyId, '花费:', supply.basePrice);
    }

    /**
     * 购买升级
     */
    function buyUpgrade(upgradeId) {
        var state = App.getState();
        var upgrade = null;
        for (var i = 0; i < GameConfig.UPGRADES.length; i++) {
            if (GameConfig.UPGRADES[i].id === upgradeId) {
                upgrade = GameConfig.UPGRADES[i];
                break;
            }
        }
        if (!upgrade) return;

        var currentLevel = state.upgrades[upgradeId] || 0;
        if (currentLevel >= upgrade.maxLevel) {
            UIManager.showToast('已达最高等级！', 'warning');
            return;
        }

        var cost = Math.round(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
        if (state.coins < cost) {
            UIManager.showToast('金币不足！', 'error');
            return;
        }

        state.coins = Math.round((state.coins - cost) * 100) / 100;
        state.upgrades[upgradeId] = currentLevel + 1;

        UIManager.showToast(upgrade.name + ' 升级到 Lv.' + (currentLevel + 1) + '！', 'success');
        UIManager.vibrate(50);

        App.setState(state);
        App.refreshUI();
        render(state);

        console.log('[Shop] 升级:', upgradeId, 'Lv.', currentLevel + 1, '花费:', cost);
    }

    return {
        render: render
    };
})();
