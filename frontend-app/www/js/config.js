/**
 * 游戏配置常量
 * 所有可调参数集中管理，便于平衡性调整
 */
'use strict';

var GameConfig = {
    // ========== AdMob 测试广告ID ==========
    // ⚠️ 发布前必须替换为真实ID！参见 docs/release-guide.md
    AD_APP_ID: 'ca-app-pub-3940256099942544~3347511713',       // AdMob App ID (测试)
    AD_BANNER_ID: 'ca-app-pub-3940256099942544/6300978111',     // Banner (测试)
    AD_INTERSTITIAL_ID: 'ca-app-pub-3940256099942544/1033173712', // Interstitial (测试)
    AD_REWARDED_ID: 'ca-app-pub-3940256099942544/5224354917',   // Rewarded Video (测试)

    // ========== 广告频率控制 ==========
    INTERSTITIAL_MIN_INTERVAL: 15 * 60 * 1000,  // 15分钟最小间隔(ms)
    INTERSTITIAL_NAV_COUNT: 3,                    // 每N次导航触发一次

    // ========== 广告奖励 ==========
    REWARD_COINS: 100,
    REWARD_BOOST_DURATION: 2 * 60 * 1000,  // 双倍销售持续时间(ms)
    REWARD_SUPPLY_AMOUNT: 20,

    // ========== 配方范围 ==========
    RECIPE_MIN: 0,
    RECIPE_MAX: {
        lemons: 12,
        sugar: 12,
        water: 12,
        ice: 12
    },

    // ========== 默认配方 ==========
    DEFAULT_RECIPE: {
        lemons: 4,
        sugar: 4,
        water: 6,
        ice: 4
    },

    // ========== 理想配方(天气相关) ==========
    IDEAL_RECIPES: {
        hot:    { lemons: 5, sugar: 3, water: 6, ice: 6 },
        warm:   { lemons: 4, sugar: 4, water: 6, ice: 4 },
        cool:   { lemons: 3, sugar: 5, water: 5, ice: 2 },
        cold:   { lemons: 2, sugar: 6, water: 4, ice: 1 }
    },

    // ========== 定价 ==========
    PRICE_MIN: 0.25,
    PRICE_MAX: 10.00,
    PRICE_STEP: 0.25,
    DEFAULT_PRICE: 1.00,

    // ========== 天气系统 ==========
    WEATHER_TYPES: [
        { id: 'sunny_hot',  icon: '☀️', name: '晴天', temp: [30, 38], category: 'hot',  demandMod: 1.3, hint: '大热天，柠檬水需求旺盛！' },
        { id: 'sunny_warm', icon: '🌤️', name: '晴朗', temp: [24, 30], category: 'warm', demandMod: 1.1, hint: '好天气，适合卖柠檬水' },
        { id: 'cloudy',     icon: '⛅', name: '多云', temp: [20, 26], category: 'warm', demandMod: 0.9, hint: '天气还行，生意一般' },
        { id: 'overcast',   icon: '☁️', name: '阴天', temp: [16, 22], category: 'cool', demandMod: 0.7, hint: '有点凉，顾客可能少一些' },
        { id: 'rainy',      icon: '🌧️', name: '下雨', temp: [14, 20], category: 'cool', demandMod: 0.4, hint: '下雨天，出门的人不多...' },
        { id: 'cold',       icon: '❄️', name: '寒冷', temp: [5, 14],  category: 'cold', demandMod: 0.3, hint: '太冷了，几乎没人想喝冷饮' }
    ],

    // ========== 初始库存 ==========
    INITIAL_INVENTORY: {
        lemons: 30,
        sugar: 40,
        ice: 50,
        cups: 20
    },

    // ========== 商店 - 原料 ==========
    SUPPLIES: [
        { id: 'lemons', name: '柠檬',   icon: '🍋', amount: 30, basePrice: 15 },
        { id: 'sugar',  name: '糖',     icon: '🍬', amount: 40, basePrice: 10 },
        { id: 'ice',    name: '冰块',   icon: '🧊', amount: 50, basePrice: 8 },
        { id: 'cups',   name: '杯子',   icon: '🥤', amount: 30, basePrice: 12 }
    ],

    // ========== 商店 - 升级 ==========
    UPGRADES: [
        {
            id: 'stand', name: '摊位', icon: '🏪', maxLevel: 10,
            desc: '提升每日最大顾客数',
            baseCost: 50, costMultiplier: 1.8,
            effect: function(level) { return 5 + level * 3; }  // 最大顾客数
        },
        {
            id: 'sign', name: '招牌', icon: '📢', maxLevel: 10,
            desc: '提升顾客吸引力',
            baseCost: 40, costMultiplier: 1.6,
            effect: function(level) { return 1 + level * 0.1; }  // 吸引力倍率
        },
        {
            id: 'equipment', name: '设备', icon: '⚙️', maxLevel: 10,
            desc: '降低原料消耗',
            baseCost: 60, costMultiplier: 2.0,
            effect: function(level) { return Math.max(0.5, 1 - level * 0.05); }  // 消耗倍率
        },
        {
            id: 'decoration', name: '装饰', icon: '🎨', maxLevel: 10,
            desc: '提升声望增长速度',
            baseCost: 35, costMultiplier: 1.5,
            effect: function(level) { return 1 + level * 0.15; }  // 声望倍率
        }
    ],

    // ========== 成就系统 ==========
    ACHIEVEMENTS: [
        { id: 'first_sale',    icon: '🎉', name: '初次营业',     desc: '完成第一天的营业', check: function(s) { return s.totalDays >= 1; } },
        { id: 'earn_100',      icon: '💰', name: '小有积蓄',     desc: '累计赚取100金币', check: function(s) { return s.totalEarnings >= 100; } },
        { id: 'earn_1000',     icon: '💎', name: '小富翁',       desc: '累计赚取1000金币', check: function(s) { return s.totalEarnings >= 1000; } },
        { id: 'earn_10000',    icon: '👑', name: '柠檬大亨',     desc: '累计赚取10000金币', check: function(s) { return s.totalEarnings >= 10000; } },
        { id: 'sell_100',      icon: '🥤', name: '百杯达成',     desc: '累计售出100杯', check: function(s) { return s.totalSold >= 100; } },
        { id: 'sell_1000',     icon: '🏆', name: '千杯传说',     desc: '累计售出1000杯', check: function(s) { return s.totalSold >= 1000; } },
        { id: 'day_7',         icon: '📅', name: '坚持一周',     desc: '经营满7天', check: function(s) { return s.totalDays >= 7; } },
        { id: 'day_30',        icon: '🗓️', name: '月度经营者',   desc: '经营满30天', check: function(s) { return s.totalDays >= 30; } },
        { id: 'reputation_80', icon: '⭐', name: '口碑载道',     desc: '声望达到80', check: function(s) { return s.reputation >= 80; } },
        { id: 'reputation_100',icon: '🌟', name: '传奇摊位',     desc: '声望达到100', check: function(s) { return s.reputation >= 100; } },
        { id: 'upgrade_max',   icon: '🔧', name: '满级装备',     desc: '任意升级达到满级', check: function(s) { return s.maxUpgradeLevel >= 10; } },
        { id: 'rainy_profit',  icon: '🌧️', name: '风雨无阻',     desc: '在雨天盈利超过50', check: function(s) { return s.rainyProfit >= 50; } }
    ],

    // ========== 顾客反馈 ==========
    CUSTOMER_MESSAGES: {
        love:     ['太好喝了！🤩', '完美的柠檬水！', '我还要再来一杯！', '这是我喝过最棒的！'],
        like:     ['不错哦 😊', '挺好喝的', '味道可以', '还会再来的'],
        neutral:  ['还行吧 😐', '一般般', '凑合能喝', '中规中矩'],
        dislike:  ['有点奇怪 😕', '不太好喝...', '味道怪怪的', '下次改改配方吧'],
        hate:     ['太难喝了！😤', '这什么东西...', '我要退钱！', '再也不来了'],
        expensive:['太贵了！💸', '这价格也太离谱了', '抢钱啊？', '买不起买不起'],
        cheap:    ['这么便宜？赚到了！', '良心价格！', '太划算了']
    },

    // ========== 游戏平衡 ==========
    BASE_CUSTOMERS: 8,
    REPUTATION_DECAY: 0.5,
    SATISFACTION_WEIGHT: {
        recipe: 0.5,
        price: 0.3,
        reputation: 0.2
    },

    // ========== 存储键 ==========
    STORAGE_KEY: 'lemonade_stand_save'
};
