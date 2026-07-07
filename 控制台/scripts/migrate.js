/**
 * 数据迁移脚本：从旧矩阵 HTML 提取数据 → seeds.json
 *
 * 用法：node scripts/migrate.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const HTML_PATH = path.join(__dirname, '..', '..', '生态矩阵', 'index.html');
const SEEDS_PATH = path.join(__dirname, '..', 'data', 'seeds.json');

console.log('🌱 开始数据迁移...');
console.log(`   源文件：${HTML_PATH}`);
console.log(`   目标文件：${SEEDS_PATH}`);

// 读取 HTML
const html = fs.readFileSync(HTML_PATH, 'utf-8');

// 提取 data 数组的 JS 代码段（从 const data = [ 到 ]; 后紧跟的 // ====）
const dataMatch = html.match(/const data = \[([\s\S]*?)\];\s*\n\s*\/\/\s*=+/);
if (!dataMatch) {
  console.error('❌ 未找到 data 数组，请确认 HTML 文件中存在 const data = [...] 定义');
  process.exit(1);
}

// 在沙箱中执行，提取数据
const jsCode = `const data = [${dataMatch[1]}]; data;`;
let oldData;
try {
  oldData = vm.runInContext(jsCode, vm.createContext({}));
} catch (err) {
  console.error('❌ 解析 data 数组失败:', err.message);
  process.exit(1);
}
if (!Array.isArray(oldData) || oldData.length === 0) {
  console.error('❌ 提取的数据为空或格式不正确');
  process.exit(1);
}

console.log(`   提取到 ${oldData.length} 条原始数据`);

// 转换为 seeds.json 格式
const seeds = oldData.map((item, index) => {
  // 从 trigger 字符串推断启用模式
  const triggerText = item.trigger || '';
  let mode = 'manual';
  if (triggerText.includes('自动') && !triggerText.includes('手动')) {
    mode = 'auto';
  } else if (triggerText.includes('上下文')) {
    mode = 'context';
  } else if (triggerText.includes('内部')) {
    mode = 'internal';
  }

  return {
    id: `seed-${String(index + 1).padStart(3, '0')}`,
    type: item.type || 'unknown',
    name: item.name || '',
    category: item.cat || '未分类',
    desc: item.desc || '',
    scenarios: item.scenario || [],
    activation: {
      mode,
      detail: triggerText
    },
    sourcePath: '',
    status: 'active'
  };
});

const output = {
  version: '1.0',
  updatedAt: new Date().toISOString(),
  seeds
};

fs.writeFileSync(SEEDS_PATH, JSON.stringify(output, null, 2), 'utf-8');

// 统计
const stats = {};
seeds.forEach(s => { stats[s.type] = (stats[s.type] || 0) + 1; });
console.log('✅ 迁移完成！');
console.log(`   总计 ${seeds.length} 颗种子入库`);
Object.entries(stats).forEach(([type, count]) => {
  console.log(`   ${type}: ${count}`);
});
