/**
 * 国际化 (i18n) 模块
 * 支持中文(默认)和英文，可扩展更多语言
 * 通过 data-i18n 属性自动翻译 DOM 元素
 */
'use strict';

var I18n = (function() {
    var currentLang = 'zh';
    var LANG_KEY = 'lemonade_lang';

    var translations = {
        zh: {
            'app.title': '柠檬水小摊',
            'status.day': '天',
            'weather.hint.hot': '大热天，柠檬水需求旺盛！',
            'weather.hint.warm': '好天气，适合卖柠檬水',
            'weather.hint.cool': '有点凉，顾客可能少一些',
            'weather.hint.cold': '太冷了，几乎没人想喝冷饮',
            'recipe.title': '🧪 配方调整',
            'recipe.lemons': '🍋 柠檬',
            'recipe.sugar': '🍬 糖(勺)',
            'recipe.water': '💧 水(杯)',
            'recipe.ice': '🧊 冰块',
            'recipe.score': '配方评分：',
            'pricing.title': '💰 定价',
            'pricing.unit': '/杯',
            'inventory.title': '📦 库存',
            'inventory.canMake': '可制作',
            'inventory.cups': '杯',
            'btn.startSelling': '开始今天的营业！',
            'reward.title': '🎁 免费奖励',
            'reward.coins': '看广告得 100金币',
            'reward.boost': '看广告 双倍销售2分钟',
            'reward.supply': '看广告 免费补充原料',
            'selling.status': '营业中...',
            'selling.sold': '已售出',
            'selling.income': '收入',
            'selling.done': '今日营业结束！',
            'summary.title': '📊 今日结算',
            'summary.sold': '售出杯数',
            'summary.income': '总收入',
            'summary.cost': '原料成本',
            'summary.profit': '净利润',
            'summary.satisfaction': '顾客满意度',
            'summary.reputation': '声望变化',
            'btn.nextDay': '迎接新的一天 →',
            'shop.supplies': '🛒 购买原料',
            'shop.upgrades': '⬆️ 升级摊位',
            'stats.title': '📈 经营统计',
            'stats.days': '总营业天数',
            'stats.income': '总收入',
            'stats.sold': '总售出',
            'stats.best': '最高日收入',
            'achievements.title': '🏆 成就',
            'nav.home': '主页',
            'nav.shop': '商店',
            'nav.stats': '统计',
            'toast.noStock': '库存不足，请先购买原料！',
            'toast.noRecipe': '请先调整配方！',
            'toast.bought': '购买了',
            'toast.upgraded': '升级到',
            'toast.noCoins': '金币不足！',
            'toast.maxLevel': '已达最高等级！',
            'toast.networkOff': '网络已断开，部分功能可能不可用',
            'toast.networkOn': '网络已恢复',
            'modal.cancel': '取消',
            'modal.watchAd': '观看广告',
            'privacy.title': '隐私政策',
            'terms.title': '服务条款',
            'settings.language': '语言'
        },
        en: {
            'app.title': 'Lemonade Stand',
            'status.day': 'Day',
            'weather.hint.hot': 'Hot day, lemonade demand is high!',
            'weather.hint.warm': 'Nice weather for lemonade',
            'weather.hint.cool': 'A bit cool, fewer customers',
            'weather.hint.cold': 'Too cold, almost no one wants cold drinks',
            'recipe.title': '🧪 Recipe',
            'recipe.lemons': '🍋 Lemons',
            'recipe.sugar': '🍬 Sugar',
            'recipe.water': '💧 Water',
            'recipe.ice': '🧊 Ice',
            'recipe.score': 'Recipe Score: ',
            'pricing.title': '💰 Pricing',
            'pricing.unit': '/cup',
            'inventory.title': '📦 Inventory',
            'inventory.canMake': 'Can make',
            'inventory.cups': 'cups',
            'btn.startSelling': 'Start selling today!',
            'reward.title': '🎁 Free Rewards',
            'reward.coins': 'Watch ad for 100 coins',
            'reward.boost': 'Watch ad for 2min double sales',
            'reward.supply': 'Watch ad for free supplies',
            'selling.status': 'Selling...',
            'selling.sold': 'Sold',
            'selling.income': 'Income',
            'selling.done': 'Day is over!',
            'summary.title': '📊 Daily Summary',
            'summary.sold': 'Cups Sold',
            'summary.income': 'Total Income',
            'summary.cost': 'Material Cost',
            'summary.profit': 'Net Profit',
            'summary.satisfaction': 'Satisfaction',
            'summary.reputation': 'Reputation Change',
            'btn.nextDay': 'Start Next Day →',
            'shop.supplies': '🛒 Buy Supplies',
            'shop.upgrades': '⬆️ Upgrades',
            'stats.title': '📈 Statistics',
            'stats.days': 'Total Days',
            'stats.income': 'Total Income',
            'stats.sold': 'Total Sold',
            'stats.best': 'Best Day Income',
            'achievements.title': '🏆 Achievements',
            'nav.home': 'Home',
            'nav.shop': 'Shop',
            'nav.stats': 'Stats',
            'toast.noStock': 'Not enough stock, buy supplies first!',
            'toast.noRecipe': 'Please adjust recipe first!',
            'toast.bought': 'Bought',
            'toast.upgraded': 'Upgraded to',
            'toast.noCoins': 'Not enough coins!',
            'toast.maxLevel': 'Max level reached!',
            'toast.networkOff': 'Network disconnected',
            'toast.networkOn': 'Network restored',
            'modal.cancel': 'Cancel',
            'modal.watchAd': 'Watch Ad',
            'privacy.title': 'Privacy Policy',
            'terms.title': 'Terms of Service',
            'settings.language': 'Language'
        }
    };

    function init() {
        try {
            var saved = localStorage.getItem(LANG_KEY);
            if (saved && translations[saved]) {
                currentLang = saved;
            } else {
                // 自动检测系统语言
                var sysLang = (navigator.language || navigator.userLanguage || 'zh').toLowerCase();
                currentLang = sysLang.indexOf('zh') === 0 ? 'zh' : 'en';
            }
        } catch (e) {
            currentLang = 'zh';
        }
        console.log('[I18n] 当前语言:', currentLang);
    }

    function t(key) {
        var dict = translations[currentLang] || translations['zh'];
        return dict[key] || key;
    }

    function setLang(lang) {
        if (!translations[lang]) return;
        currentLang = lang;
        try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
        applyTranslations();
    }

    function getLang() { return currentLang; }

    function getAvailableLanguages() {
        return [
            { code: 'zh', name: '中文' },
            { code: 'en', name: 'English' }
        ];
    }

    function applyTranslations() {
        var elements = document.querySelectorAll('[data-i18n]');
        for (var i = 0; i < elements.length; i++) {
            var key = elements[i].getAttribute('data-i18n');
            elements[i].textContent = t(key);
        }
    }

    return {
        init: init, t: t, setLang: setLang, getLang: getLang,
        getAvailableLanguages: getAvailableLanguages, applyTranslations: applyTranslations
    };
})();
