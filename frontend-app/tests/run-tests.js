/**
 * 柠檬水小摊 - 单元测试运行器
 * 在 Node.js 环境下测试核心游戏逻辑
 * 运行: node tests/run-tests.js
 */
'use strict';

var passed = 0;
var failed = 0;
var total = 0;

function assert(condition, message) {
    total++;
    if (condition) {
        passed++;
        console.log('  ✅ ' + message);
    } else {
        failed++;
        console.error('  ❌ ' + message);
    }
}

function assertEqual(actual, expected, message) {
    assert(actual === expected, message + ' (expected: ' + expected + ', got: ' + actual + ')');
}

function assertRange(value, min, max, message) {
    assert(value >= min && value <= max, message + ' (value: ' + value + ', range: [' + min + ', ' + max + '])');
}

// ========== 模拟浏览器环境 ==========
global.window = {};
Object.defineProperty(global, 'navigator', {
    value: { vibrate: function() {}, language: 'zh-CN', onLine: true },
    writable: true,
    configurable: true
});
global.document = {
    addEventListener: function() {},
    getElementById: function() { return { textContent: '', innerHTML: '', style: {}, classList: { add: function(){}, remove: function(){} }, setAttribute: function(){} }; },
    querySelectorAll: function() { return []; }
};
global.localStorage = (function() {
    var store = {};
    return {
        getItem: function(k) { return store[k] || null; },
        setItem: function(k, v) { store[k] = String(v); },
        removeItem: function(k) { delete store[k]; }
    };
})();

// 加载模块
var fs = require('fs');
var path = require('path');
var vm = require('vm');

// 创建共享的沙箱上下文
var sandbox = {
    window: global.window,
    navigator: global.navigator,
    document: global.document,
    localStorage: global.localStorage,
    console: console,
    Date: Date,
    Math: Math,
    JSON: JSON,
    Array: Array,
    Object: Object,
    String: String,
    Number: Number,
    parseInt: parseInt,
    parseFloat: parseFloat,
    setTimeout: setTimeout,
    setInterval: setInterval,
    clearInterval: clearInterval,
    Infinity: Infinity
};
vm.createContext(sandbox);

function loadScript(filePath) {
    var code = fs.readFileSync(path.join(__dirname, '..', 'www', 'js', filePath), 'utf8');
    vm.runInContext(code, sandbox, { filename: filePath });
}

// 加载游戏模块
loadScript('config.js');
loadScript('storage.js');
loadScript('game-engine.js');

// 从沙箱提取到本地变量
var GameConfig = sandbox.GameConfig;
var StorageManager = sandbox.StorageManager;
var GameEngine = sandbox.GameEngine;

// ========== 测试套件 ==========

console.log('\n🧪 GameConfig 测试');
assert(typeof GameConfig === 'object', 'GameConfig 已定义');
assert(GameConfig.AD_BANNER_ID.indexOf('ca-app-pub-3940256099942544') === 0, '使用测试广告 ID');
assertEqual(GameConfig.PRICE_MIN, 0.25, '最低价格为 0.25');
assertEqual(GameConfig.WEATHER_TYPES.length, 6, '有 6 种天气类型');
assertEqual(GameConfig.ACHIEVEMENTS.length, 12, '有 12 个成就');
assertEqual(GameConfig.SUPPLIES.length, 4, '有 4 种原料');
assertEqual(GameConfig.UPGRADES.length, 4, '有 4 种升级');

console.log('\n🧪 StorageManager 测试');
assert(typeof StorageManager === 'object', 'StorageManager 已定义');
var defaultState = StorageManager.getDefaultState();
assertEqual(defaultState.coins, 50, '初始金币为 50');
assertEqual(defaultState.day, 1, '初始天数为 1');
assertEqual(defaultState.reputation, 50, '初始声望为 50');
assertEqual(defaultState.inventory.lemons, 30, '初始柠檬为 30');
assert(StorageManager.save(defaultState), '保存成功');
assert(StorageManager.hasSave(), '存档存在');
var loaded = StorageManager.load();
assertEqual(loaded.coins, 50, '加载后金币正确');
assertEqual(loaded.day, 1, '加载后天数正确');
assert(StorageManager.clear(), '清除成功');
assert(!StorageManager.hasSave(), '清除后无存档');

console.log('\n🧪 GameEngine 天气系统测试');
var weather1 = GameEngine.generateWeather(1);
assert(weather1 !== null, '天气已生成');
assert(typeof weather1.temp === 'number', '温度为数字');
assert(weather1.icon.length > 0, '天气图标存在');
assert(weather1.demandMod > 0, '需求修正 > 0');
var weather2 = GameEngine.generateWeather(1);
assertEqual(weather1.id, weather2.id, '相同天数生成相同天气(确定性)');
var weather3 = GameEngine.generateWeather(15);
assert(weather3 !== null, '第15天天气已生成');

console.log('\n🧪 GameEngine 配方评分测试');
GameEngine.generateWeather(1); // 确保有天气
var score1 = GameEngine.calculateRecipeScore({ lemons: 4, sugar: 4, water: 6, ice: 4 });
assertRange(score1, 0, 100, '配方评分在 0-100 范围');
var score2 = GameEngine.calculateRecipeScore({ lemons: 0, sugar: 0, water: 0, ice: 0 });
assert(score2 < score1, '全零配方评分低于正常配方');
var stars = GameEngine.getRecipeStars(85);
assert(stars.indexOf('★') !== -1, '星级包含星号');

console.log('\n🧪 GameEngine 可制作杯数测试');
var maxCups = GameEngine.calculateMaxCups(
    { lemons: 2, sugar: 2, water: 3, ice: 2 },
    { lemons: 10, sugar: 10, ice: 10, cups: 5 },
    0
);
assertEqual(maxCups, 5, '受杯子数量限制为 5');
var maxCups2 = GameEngine.calculateMaxCups(
    { lemons: 5, sugar: 2, water: 3, ice: 2 },
    { lemons: 10, sugar: 10, ice: 10, cups: 20 },
    0
);
assertEqual(maxCups2, 2, '受柠檬数量限制为 2');
var maxCups3 = GameEngine.calculateMaxCups(
    { lemons: 2, sugar: 2, water: 3, ice: 2 },
    { lemons: 0, sugar: 10, ice: 10, cups: 20 },
    0
);
assertEqual(maxCups3, 0, '柠檬为 0 时无法制作');

console.log('\n🧪 GameEngine 销售模拟测试');
var testState = StorageManager.getDefaultState();
GameEngine.generateWeather(testState.day);
var results = GameEngine.simulateDay(testState);
assert(typeof results.income === 'number', '收入为数字');
assert(typeof results.actualBuyers === 'number', '实际购买者为数字');
assert(results.actualBuyers >= 0, '购买者 >= 0');
assert(results.feedbacks.length > 0, '有顾客反馈');
assert(typeof results.satisfaction === 'number', '满意度为数字');
assertRange(results.satisfaction, 0, 100, '满意度在 0-100');

console.log('\n🧪 GameEngine 结果应用测试');
var beforeCoins = testState.coins;
var appliedState = GameEngine.applyResults(testState, results);
assert(appliedState.day === 2, '天数推进到 2');
assert(appliedState.stats.totalDays === 1, '总天数为 1');
if (results.income > 0) {
    assert(appliedState.coins > beforeCoins, '有收入时金币增加');
}

console.log('\n🧪 GameEngine 成就检查测试');
var achState = StorageManager.getDefaultState();
achState.stats.totalDays = 1;
achState.stats.totalEarnings = 100;
achState.stats.totalSold = 10;
var newAch = GameEngine.checkAchievements(achState);
assert(newAch.length > 0, '有新成就解锁');
assert(achState.achievements.indexOf('first_sale') !== -1, '初次营业成就已解锁');
assert(achState.achievements.indexOf('earn_100') !== -1, '小有积蓄成就已解锁');

console.log('\n🧪 GameEngine 价格提示测试');
assertEqual(GameEngine.getPriceHint(0.25), '超低价！薄利多销', '0.25 为超低价');
assertEqual(GameEngine.getPriceHint(1.0), '价格亲民', '1.0 为亲民');
assertEqual(GameEngine.getPriceHint(5.0), '天价柠檬水！', '5.0 为天价');

// ========== 结果汇总 ==========
console.log('\n' + '='.repeat(40));
console.log('测试结果: ' + passed + '/' + total + ' 通过');
if (failed > 0) {
    console.log('❌ ' + failed + ' 个测试失败');
    process.exit(1);
} else {
    console.log('✅ 全部通过！');
    process.exit(0);
}
