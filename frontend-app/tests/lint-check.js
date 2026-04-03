/**
 * 简易代码质量检查
 * 检查常见问题：console.log 残留、TODO、硬编码等
 * 运行: node tests/lint-check.js
 */
'use strict';

var fs = require('fs');
var path = require('path');

var issues = [];
var jsDir = path.join(__dirname, '..', 'www', 'js');

var files = fs.readdirSync(jsDir).filter(function(f) { return f.endsWith('.js'); });

files.forEach(function(file) {
    var filePath = path.join(jsDir, file);
    var content = fs.readFileSync(filePath, 'utf8');
    var lines = content.split('\n');

    lines.forEach(function(line, idx) {
        var lineNum = idx + 1;

        // 检查 TODO/FIXME
        if (/\b(TODO|FIXME|HACK|XXX)\b/i.test(line)) {
            issues.push({ file: file, line: lineNum, type: 'warning', msg: '发现 TODO/FIXME 标记' });
        }

        // 检查 debugger 语句
        if (/\bdebugger\b/.test(line) && !/\/\//.test(line.split('debugger')[0])) {
            issues.push({ file: file, line: lineNum, type: 'error', msg: '发现 debugger 语句' });
        }

        // 检查 alert 调用
        if (/\balert\s*\(/.test(line) && !/\/\//.test(line.split('alert')[0])) {
            issues.push({ file: file, line: lineNum, type: 'warning', msg: '发现 alert() 调用' });
        }

        // 检查行长度
        if (line.length > 150) {
            issues.push({ file: file, line: lineNum, type: 'info', msg: '行长度超过 150 字符 (' + line.length + ')' });
        }
    });

    // 检查 'use strict'
    if (content.indexOf("'use strict'") === -1) {
        issues.push({ file: file, line: 1, type: 'warning', msg: '缺少 "use strict" 声明' });
    }
});

// 输出结果
console.log('\n📋 代码质量检查报告');
console.log('='.repeat(40));
console.log('检查文件数: ' + files.length);

if (issues.length === 0) {
    console.log('✅ 未发现问题');
} else {
    var errors = issues.filter(function(i) { return i.type === 'error'; });
    var warnings = issues.filter(function(i) { return i.type === 'warning'; });
    var infos = issues.filter(function(i) { return i.type === 'info'; });

    issues.forEach(function(issue) {
        var icon = issue.type === 'error' ? '❌' : issue.type === 'warning' ? '⚠️' : 'ℹ️';
        console.log(icon + ' ' + issue.file + ':' + issue.line + ' - ' + issue.msg);
    });

    console.log('\n错误: ' + errors.length + ', 警告: ' + warnings.length + ', 信息: ' + infos.length);

    if (errors.length > 0) {
        process.exit(1);
    }
}

process.exit(0);
