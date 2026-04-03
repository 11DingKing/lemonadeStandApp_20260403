/**
 * 图标生成脚本
 * 生成各密度的 Android 图标占位文件
 * 
 * 生产环境请使用专业设计工具替换这些占位图标
 * 推荐工具: Android Asset Studio (https://romannurik.github.io/AndroidAssetStudio/)
 * 
 * 运行: node generate-icons.js
 */
'use strict';

var fs = require('fs');
var path = require('path');

// 1x1 像素透明 PNG (最小有效 PNG)
var PLACEHOLDER_PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
    'base64'
);

var icons = [
    { name: 'icon-36.png', size: 36 },
    { name: 'icon-48.png', size: 48 },
    { name: 'icon-72.png', size: 72 },
    { name: 'icon-96.png', size: 96 },
    { name: 'icon-144.png', size: 144 },
    { name: 'icon-192.png', size: 192 }
];

var dir = __dirname;

icons.forEach(function(icon) {
    var filePath = path.join(dir, icon.name);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, PLACEHOLDER_PNG);
        console.log('Created placeholder: ' + icon.name + ' (' + icon.size + 'x' + icon.size + ')');
    }
});

console.log('\n⚠️  这些是占位图标，请在发布前替换为正式设计的图标文件。');
console.log('推荐尺寸: ldpi=36, mdpi=48, hdpi=72, xhdpi=96, xxhdpi=144, xxxhdpi=192');
