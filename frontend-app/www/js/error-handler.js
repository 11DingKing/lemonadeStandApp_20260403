/**
 * 全局错误处理与崩溃收集模块
 * 捕获未处理异常、Promise 拒绝、网络异常、存储异常
 * 本地记录错误日志，便于调试和后续接入远程上报
 */
'use strict';

var ErrorHandler = (function() {
    var ERROR_LOG_KEY = 'lemonade_error_log';
    var MAX_LOG_ENTRIES = 50;

    /**
     * 初始化全局错误捕获
     */
    function init() {
        // 捕获未处理的 JS 异常
        window.onerror = function(message, source, lineno, colno, error) {
            log('uncaught_error', {
                message: message,
                source: source,
                line: lineno,
                col: colno,
                stack: error && error.stack ? error.stack : ''
            });
            // 向用户展示友好提示，不崩溃
            if (typeof UIManager !== 'undefined' && UIManager.showToast) {
                UIManager.showToast('发生了一个错误，已自动记录', 'error');
            }
            return true; // 阻止默认错误处理
        };

        // 捕获未处理的 Promise 拒绝
        window.addEventListener('unhandledrejection', function(event) {
            var reason = event.reason;
            log('unhandled_promise', {
                message: reason && reason.message ? reason.message : String(reason),
                stack: reason && reason.stack ? reason.stack : ''
            });
            event.preventDefault();
        });

        // 监听网络状态变化
        document.addEventListener('offline', function() {
            log('network_offline', { timestamp: Date.now() });
            if (typeof UIManager !== 'undefined' && UIManager.showToast) {
                UIManager.showToast('网络已断开，部分功能可能不可用', 'warning');
            }
        });

        document.addEventListener('online', function() {
            log('network_online', { timestamp: Date.now() });
            if (typeof UIManager !== 'undefined' && UIManager.showToast) {
                UIManager.showToast('网络已恢复', 'info');
            }
        });

        // 监听存储配额
        checkStorageQuota();

        console.log('[ErrorHandler] 全局错误处理已初始化');
    }

    /**
     * 记录错误日志
     * @param {string} type - 错误类型
     * @param {*} detail - 错误详情
     */
    function log(type, detail) {
        var entry = {
            type: type,
            detail: detail,
            time: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        console.error('[ErrorHandler]', type, detail);

        // 写入本地存储
        try {
            var logs = getErrorLogs();
            logs.push(entry);
            // 保留最近 N 条
            if (logs.length > MAX_LOG_ENTRIES) {
                logs = logs.slice(logs.length - MAX_LOG_ENTRIES);
            }
            localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(logs));
        } catch (e) {
            // 存储本身出错，只输出到控制台
            console.error('[ErrorHandler] 无法写入错误日志:', e);
        }
    }

    /**
     * 获取错误日志
     */
    function getErrorLogs() {
        try {
            var json = localStorage.getItem(ERROR_LOG_KEY);
            if (json) {
                return JSON.parse(json);
            }
        } catch (e) {
            console.error('[ErrorHandler] 读取错误日志失败:', e);
        }
        return [];
    }

    /**
     * 清除错误日志
     */
    function clearLogs() {
        try {
            localStorage.removeItem(ERROR_LOG_KEY);
            console.log('[ErrorHandler] 错误日志已清除');
        } catch (e) {
            console.error('[ErrorHandler] 清除错误日志失败:', e);
        }
    }

    /**
     * 检查存储配额
     */
    function checkStorageQuota() {
        if (navigator.storage && navigator.storage.estimate) {
            navigator.storage.estimate().then(function(estimate) {
                var usagePercent = (estimate.usage / estimate.quota * 100).toFixed(1);
                if (usagePercent > 80) {
                    log('storage_warning', {
                        usage: estimate.usage,
                        quota: estimate.quota,
                        percent: usagePercent
                    });
                    console.warn('[ErrorHandler] 存储空间使用率:', usagePercent + '%');
                }
            }).catch(function() {
                // 不支持 storage estimate，忽略
            });
        }
    }

    /**
     * 安全执行函数（包装器）
     * 用于包装可能出错的回调
     */
    function safeExecute(fn, context, args) {
        try {
            return fn.apply(context || null, args || []);
        } catch (e) {
            log('safe_execute_error', {
                fnName: fn.name || 'anonymous',
                message: e.message,
                stack: e.stack
            });
            return undefined;
        }
    }

    /**
     * 获取错误摘要（用于统计页面展示）
     */
    function getSummary() {
        var logs = getErrorLogs();
        var summary = {
            total: logs.length,
            types: {}
        };
        for (var i = 0; i < logs.length; i++) {
            var type = logs[i].type;
            summary.types[type] = (summary.types[type] || 0) + 1;
        }
        return summary;
    }

    return {
        init: init,
        log: log,
        getErrorLogs: getErrorLogs,
        clearLogs: clearLogs,
        safeExecute: safeExecute,
        getSummary: getSummary
    };
})();
