/**
 * 游戏核心引擎
 * 负责天气、配方评分、销售模拟、声望计算等核心逻辑
 */
'use strict';

var GameEngine = (function() {
    var currentWeather = null;

    /**
     * 生成今日天气
     */
    function generateWeather(day) {
        // 基于天数的伪随机，让天气有一定规律
        var seed = day * 13 + 7;
        var rand = seededRandom(seed);
        var types = GameConfig.WEATHER_TYPES;

        // 季节倾向：每30天一个周期
        var seasonPhase = (day % 30) / 30;
        var weights;
        if (seasonPhase < 0.4) {
            // 夏季偏热
            weights = [0.3, 0.3, 0.2, 0.1, 0.05, 0.05];
        } else if (seasonPhase < 0.7) {
            // 秋季温和
            weights = [0.1, 0.2, 0.3, 0.2, 0.15, 0.05];
        } else {
            // 冬季偏冷
            weights = [0.05, 0.1, 0.15, 0.3, 0.2, 0.2];
        }

        var cumulative = 0;
        for (var i = 0; i < weights.length; i++) {
            cumulative += weights[i];
            if (rand < cumulative) {
                var weather = types[i];
                var tempRange = weather.temp;
                var temp = Math.round(tempRange[0] + seededRandom(seed + 1) * (tempRange[1] - tempRange[0]));
                currentWeather = {
                    id: weather.id,
                    icon: weather.icon,
                    name: weather.name,
                    temp: temp,
                    category: weather.category,
                    demandMod: weather.demandMod,
                    hint: weather.hint
                };
                return currentWeather;
            }
        }
        // fallback
        currentWeather = {
            id: types[0].id, icon: types[0].icon, name: types[0].name,
            temp: 30, category: 'hot', demandMod: 1.0, hint: types[0].hint
        };
        return currentWeather;
    }

    /**
     * 简单的种子随机数
     */
    function seededRandom(seed) {
        var x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    /**
     * 计算配方评分 (0-100)
     */
    function calculateRecipeScore(recipe) {
        if (!currentWeather) return 50;
        var ideal = GameConfig.IDEAL_RECIPES[currentWeather.category];
        if (!ideal) return 50;

        var totalDiff = 0;
        var keys = ['lemons', 'sugar', 'water', 'ice'];
        for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            var diff = Math.abs((recipe[key] || 0) - ideal[key]);
            totalDiff += diff;
        }

        // 最大偏差约为48(每项最多12)，映射到0-100
        var score = Math.max(0, 100 - totalDiff * 5);
        return Math.round(score);
    }

    /**
     * 获取配方星级显示
     */
    function getRecipeStars(score) {
        if (score >= 90) return '★★★★★';
        if (score >= 70) return '★★★★☆';
        if (score >= 50) return '★★★☆☆';
        if (score >= 30) return '★★☆☆☆';
        return '★☆☆☆☆';
    }

    /**
     * 计算价格满意度 (0-100)
     */
    function calculatePriceSatisfaction(price, recipeScore) {
        // 基于配方质量的合理价格区间
        var fairPrice = 0.5 + (recipeScore / 100) * 2.0;
        // 天气影响
        if (currentWeather) {
            fairPrice *= currentWeather.demandMod;
        }

        var ratio = price / fairPrice;
        if (ratio <= 0.5) return 100;  // 超便宜
        if (ratio <= 0.8) return 90;
        if (ratio <= 1.0) return 80;
        if (ratio <= 1.2) return 60;
        if (ratio <= 1.5) return 40;
        if (ratio <= 2.0) return 20;
        return 5;
    }

    /**
     * 计算可制作杯数
     */
    function calculateMaxCups(recipe, inventory, equipmentLevel) {
        var consumeRate = 1.0;
        // 设备升级降低消耗
        var equipUpgrade = GameConfig.UPGRADES[2]; // equipment
        if (equipUpgrade && equipmentLevel > 0) {
            consumeRate = equipUpgrade.effect(equipmentLevel);
        }

        var maxByIngredient = Infinity;
        if (recipe.lemons > 0) {
            maxByIngredient = Math.min(maxByIngredient,
                Math.floor(inventory.lemons / (recipe.lemons * consumeRate)));
        }
        if (recipe.sugar > 0) {
            maxByIngredient = Math.min(maxByIngredient,
                Math.floor(inventory.sugar / (recipe.sugar * consumeRate)));
        }
        if (recipe.ice > 0) {
            maxByIngredient = Math.min(maxByIngredient,
                Math.floor(inventory.ice / (recipe.ice * consumeRate)));
        }
        // 水不消耗库存
        maxByIngredient = Math.min(maxByIngredient, inventory.cups);

        if (maxByIngredient === Infinity) maxByIngredient = 0;
        return Math.max(0, maxByIngredient);
    }

    /**
     * 模拟一天的销售
     * 返回详细的销售结果
     */
    function simulateDay(state) {
        var recipe = state.recipe;
        var price = state.price;
        var upgrades = state.upgrades;
        var inventory = state.inventory;

        // 配方评分
        var recipeScore = calculateRecipeScore(recipe);
        var priceSatisfaction = calculatePriceSatisfaction(price, recipeScore);

        // 综合满意度
        var satisfaction = Math.round(
            recipeScore * GameConfig.SATISFACTION_WEIGHT.recipe +
            priceSatisfaction * GameConfig.SATISFACTION_WEIGHT.price +
            state.reputation * GameConfig.SATISFACTION_WEIGHT.reputation
        );
        satisfaction = Math.min(100, Math.max(0, satisfaction));

        // 计算潜在顾客数
        var standUpgrade = GameConfig.UPGRADES[0]; // stand
        var signUpgrade = GameConfig.UPGRADES[1];  // sign
        var maxCustomers = standUpgrade.effect(upgrades.stand);
        var attractionMod = signUpgrade.effect(upgrades.sign);

        var potentialCustomers = Math.round(
            GameConfig.BASE_CUSTOMERS *
            currentWeather.demandMod *
            attractionMod *
            (state.reputation / 50)
        );
        potentialCustomers = Math.min(potentialCustomers, maxCustomers);
        potentialCustomers = Math.max(1, potentialCustomers);

        // 可制作杯数
        var maxCups = calculateMaxCups(recipe, inventory, upgrades.equipment);

        // 实际购买率基于满意度
        var buyRate = satisfaction / 100;
        var actualBuyers = Math.min(
            Math.round(potentialCustomers * buyRate),
            maxCups
        );

        // 双倍加成
        var boostActive = state.boostEndTime > Date.now();
        var boostMultiplier = boostActive ? 2 : 1;

        // 计算收入和成本
        var income = actualBuyers * price * boostMultiplier;
        income = Math.round(income * 100) / 100;

        // 消耗原料
        var consumeRate = GameConfig.UPGRADES[2].effect(upgrades.equipment);
        var consumed = {
            lemons: Math.ceil(actualBuyers * recipe.lemons * consumeRate),
            sugar: Math.ceil(actualBuyers * recipe.sugar * consumeRate),
            ice: Math.ceil(actualBuyers * recipe.ice * consumeRate),
            cups: actualBuyers
        };

        // 原料成本估算
        var cost = 0;
        cost += consumed.lemons * (GameConfig.SUPPLIES[0].basePrice / GameConfig.SUPPLIES[0].amount);
        cost += consumed.sugar * (GameConfig.SUPPLIES[1].basePrice / GameConfig.SUPPLIES[1].amount);
        cost += consumed.ice * (GameConfig.SUPPLIES[2].basePrice / GameConfig.SUPPLIES[2].amount);
        cost += consumed.cups * (GameConfig.SUPPLIES[3].basePrice / GameConfig.SUPPLIES[3].amount);
        cost = Math.round(cost * 100) / 100;

        var profit = Math.round((income - cost) * 100) / 100;

        // 声望变化
        var decoUpgrade = GameConfig.UPGRADES[3]; // decoration
        var reputationMod = decoUpgrade.effect(upgrades.decoration);
        var reputationChange = 0;
        if (satisfaction >= 70) {
            reputationChange = Math.round((satisfaction - 60) / 10 * reputationMod);
        } else if (satisfaction < 40) {
            reputationChange = -Math.round((40 - satisfaction) / 10);
        }
        // 自然衰减
        reputationChange -= GameConfig.REPUTATION_DECAY;
        reputationChange = Math.round(reputationChange * 10) / 10;

        // 生成顾客反馈
        var feedbacks = generateFeedbacks(actualBuyers, potentialCustomers, satisfaction, price, recipeScore);

        return {
            potentialCustomers: potentialCustomers,
            actualBuyers: actualBuyers,
            maxCups: maxCups,
            income: income,
            cost: cost,
            profit: profit,
            satisfaction: satisfaction,
            recipeScore: recipeScore,
            priceSatisfaction: priceSatisfaction,
            reputationChange: reputationChange,
            consumed: consumed,
            feedbacks: feedbacks,
            boostActive: boostActive,
            weather: currentWeather
        };
    }

    /**
     * 生成顾客反馈消息
     */
    function generateFeedbacks(buyers, potential, satisfaction, price, recipeScore) {
        var feedbacks = [];
        var messages = GameConfig.CUSTOMER_MESSAGES;
        var count = Math.min(buyers + Math.min(2, potential - buyers), 8);

        for (var i = 0; i < count; i++) {
            var isBuyer = i < buyers;
            var feedback;

            if (!isBuyer) {
                // 没买的顾客
                if (price > 3) {
                    feedback = { type: 'negative', msg: pickRandom(messages.expensive) };
                } else {
                    feedback = { type: 'negative', msg: pickRandom(messages.dislike) };
                }
            } else if (satisfaction >= 80) {
                feedback = { type: 'positive', msg: pickRandom(messages.love) };
            } else if (satisfaction >= 60) {
                feedback = { type: 'positive', msg: pickRandom(messages.like) };
            } else if (satisfaction >= 40) {
                feedback = { type: 'neutral', msg: pickRandom(messages.neutral) };
            } else {
                feedback = { type: 'negative', msg: pickRandom(messages.dislike) };
            }

            if (isBuyer && price < 0.5) {
                feedback = { type: 'positive', msg: pickRandom(messages.cheap) };
            }

            feedbacks.push(feedback);
        }
        return feedbacks;
    }

    /**
     * 应用销售结果到游戏状态
     */
    function applyResults(state, results) {
        // 更新金币
        state.coins = Math.round((state.coins + results.income) * 100) / 100;

        // 消耗库存
        state.inventory.lemons = Math.max(0, state.inventory.lemons - results.consumed.lemons);
        state.inventory.sugar = Math.max(0, state.inventory.sugar - results.consumed.sugar);
        state.inventory.ice = Math.max(0, state.inventory.ice - results.consumed.ice);
        state.inventory.cups = Math.max(0, state.inventory.cups - results.consumed.cups);

        // 更新声望
        state.reputation = Math.max(0, Math.min(100,
            Math.round((state.reputation + results.reputationChange) * 10) / 10
        ));

        // 更新统计
        state.stats.totalEarnings = Math.round((state.stats.totalEarnings + results.income) * 100) / 100;
        state.stats.totalSold += results.actualBuyers;
        state.stats.totalDays += 1;
        if (results.income > state.stats.bestDayIncome) {
            state.stats.bestDayIncome = results.income;
        }

        // 雨天利润追踪
        if (currentWeather && (currentWeather.id === 'rainy' || currentWeather.id === 'cold')) {
            if (results.profit > 0) {
                state.stats.rainyProfit = Math.max(state.stats.rainyProfit, results.profit);
            }
        }

        // 最高升级等级
        var maxLvl = Math.max(
            state.upgrades.stand, state.upgrades.sign,
            state.upgrades.equipment, state.upgrades.decoration
        );
        state.stats.maxUpgradeLevel = maxLvl;

        // 推进天数
        state.day += 1;

        return state;
    }

    /**
     * 检查新成就
     */
    function checkAchievements(state) {
        var newAchievements = [];
        var achievements = GameConfig.ACHIEVEMENTS;
        var checkState = {
            totalDays: state.stats.totalDays,
            totalEarnings: state.stats.totalEarnings,
            totalSold: state.stats.totalSold,
            reputation: state.reputation,
            maxUpgradeLevel: state.stats.maxUpgradeLevel,
            rainyProfit: state.stats.rainyProfit
        };

        for (var i = 0; i < achievements.length; i++) {
            var ach = achievements[i];
            if (state.achievements.indexOf(ach.id) === -1 && ach.check(checkState)) {
                state.achievements.push(ach.id);
                newAchievements.push(ach);
            }
        }
        return newAchievements;
    }

    /**
     * 获取价格提示文本
     */
    function getPriceHint(price) {
        if (price <= 0.5) return '超低价！薄利多销';
        if (price <= 1.0) return '价格亲民';
        if (price <= 1.5) return '价格适中';
        if (price <= 2.5) return '有点小贵';
        if (price <= 4.0) return '价格偏高';
        return '天价柠檬水！';
    }

    function pickRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function getCurrentWeather() {
        return currentWeather;
    }

    return {
        generateWeather: generateWeather,
        calculateRecipeScore: calculateRecipeScore,
        getRecipeStars: getRecipeStars,
        calculateMaxCups: calculateMaxCups,
        simulateDay: simulateDay,
        applyResults: applyResults,
        checkAchievements: checkAchievements,
        getPriceHint: getPriceHint,
        getCurrentWeather: getCurrentWeather
    };
})();
