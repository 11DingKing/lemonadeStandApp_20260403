/**
 * 存储管理模块
 * 负责游戏进度的持久化存储与读取
 */
'use strict';

var StorageManager = (function() {
    var SAVE_KEY = GameConfig.STORAGE_KEY;

    /**
     * 获取默认游戏状态
     */
    function getDefaultState() {
        return {
            version: 1,
            coins: 50,
            day: 1,
            reputation: 50,
            recipe: {
                lemons: GameConfig.DEFAULT_RECIPE.lemons,
                sugar: GameConfig.DEFAULT_RECIPE.sugar,
                water: GameConfig.DEFAULT_RECIPE.water,
                ice: GameConfig.DEFAULT_RECIPE.ice
            },
            price: GameConfig.DEFAULT_PRICE,
            inventory: {
                lemons: GameConfig.INITIAL_INVENTORY.lemons,
                sugar: GameConfig.INITIAL_INVENTORY.sugar,
                ice: GameConfig.INITIAL_INVENTORY.ice,
                cups: GameConfig.INITIAL_INVENTORY.cups
            },
            upgrades: {
                stand: 0,
                sign: 0,
                equipment: 0,
                decoration: 0
            },
            stats: {
                totalEarnings: 0,
                totalSold: 0,
                totalDays: 0,
                bestDayIncome: 0,
                rainyProfit: 0,
                maxUpgradeLevel: 0
            },
            achievements: [],
            boostEndTime: 0,
            lastSaveTime: Date.now()
        };
    }

    /**
     * 保存游戏状态
     */
    function save(state) {
        try {
            state.lastSaveTime = Date.now();
            var json = JSON.stringify(state);
            localStorage.setItem(SAVE_KEY, json);
            console.log('[Storage] 游戏已保存');
            return true;
        } catch (e) {
            console.error('[Storage] 保存失败:', e);
            return false;
        }
    }

    /**
     * 加载游戏状态
     */
    function load() {
        try {
            var json = localStorage.getItem(SAVE_KEY);
            if (!json) {
                console.log('[Storage] 无存档，创建新游戏');
                return getDefaultState();
            }
            var state = JSON.parse(json);
            // 合并默认值，防止旧存档缺少新字段
            var defaultState = getDefaultState();
            state = mergeDeep(defaultState, state);
            console.log('[Storage] 存档已加载，第' + state.day + '天');
            return state;
        } catch (e) {
            console.error('[Storage] 加载失败，重置存档:', e);
            return getDefaultState();
        }
    }

    /**
     * 清除存档
     */
    function clear() {
        try {
            localStorage.removeItem(SAVE_KEY);
            console.log('[Storage] 存档已清除');
            return true;
        } catch (e) {
            console.error('[Storage] 清除失败:', e);
            return false;
        }
    }

    /**
     * 检查是否有存档
     */
    function hasSave() {
        return localStorage.getItem(SAVE_KEY) !== null;
    }

    /**
     * 深度合并对象
     */
    function mergeDeep(target, source) {
        var result = {};
        var key;
        for (key in target) {
            if (target.hasOwnProperty(key)) {
                result[key] = target[key];
            }
        }
        for (key in source) {
            if (source.hasOwnProperty(key)) {
                if (isPlainObject(target[key]) && isPlainObject(source[key])) {
                    result[key] = mergeDeep(target[key], source[key]);
                } else {
                    result[key] = source[key];
                }
            }
        }
        return result;
    }

    function isPlainObject(obj) {
        return obj !== null && typeof obj === 'object' && !Array.isArray(obj);
    }

    return {
        save: save,
        load: load,
        clear: clear,
        hasSave: hasSave,
        getDefaultState: getDefaultState
    };
})();
