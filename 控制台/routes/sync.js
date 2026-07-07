const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const scanner = require('../services/ccScanner');

const SEEDS_FILE = path.join(__dirname, '..', 'data', 'seeds.json');

function readSeeds() {
  if (!fs.existsSync(SEEDS_FILE)) return { seeds: [] };
  return JSON.parse(fs.readFileSync(SEEDS_FILE, 'utf-8'));
}

function writeSeeds(data) {
  fs.writeFileSync(SEEDS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// POST /api/sync/scan — 扫描 CC 目录，返回差异
router.post('/scan', async (req, res) => {
  try {
    const current = readSeeds();
    const diff = await scanner.diff(current.seeds);
    res.json({ scannedAt: new Date().toISOString(), diff });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/sync/apply — 确认应用变更
router.post('/apply', (req, res) => {
  const { add, archive } = req.body;
  const current = readSeeds();
  let seeds = [...current.seeds];

  // 归档已删除的
  if (archive && archive.length > 0) {
    seeds = seeds.map(s => {
      if (archive.includes(s.id)) return { ...s, status: 'archived' };
      return s;
    });
  }

  // 添加新的
  if (add && add.length > 0) {
    const maxId = seeds.reduce((max, s) => {
      const num = parseInt(s.id.replace('seed-', ''));
      return num > max ? num : max;
    }, 0);

    add.forEach((item, i) => {
      seeds.push({
        id: `seed-${maxId + i + 1}`,
        type: item.type,
        name: item.name,
        category: item.category || '未分类',
        desc: item.desc || '',
        scenarios: item.scenarios || ['未分类'],
        activation: item.activation || { mode: 'manual', detail: '手动调用' },
        sourcePath: item.sourcePath || '',
        status: 'active'
      });
    });
  }

  const data = { version: '1.0', updatedAt: new Date().toISOString(), seeds };
  writeSeeds(data);
  res.json({ ok: true, added: (add || []).length, archived: (archive || []).length, total: seeds.length });
});

// POST /api/sync/refresh — 刷新所有种子元数据（从源文件重新提取）
router.post('/refresh', async (req, res) => {
  try {
    const current = readSeeds();
    const os = require('os');
    const fs = require('fs');

    let updated = 0;
    for (const seed of current.seeds) {
      if (!seed.sourcePath || seed.status !== 'active') continue;
      try {
        const fullPath = seed.sourcePath.replace('~', os.homedir());
        if (!fs.existsSync(fullPath)) continue;
        const content = fs.readFileSync(fullPath, 'utf-8');
        const extracted = scanner.extractMeta(content, seed.type);

        let changed = false;
        if (extracted.desc && extracted.desc !== seed.desc) {
          seed.desc = extracted.desc;
          changed = true;
        }
        if (extracted.category && extracted.category !== seed.category && extracted.category !== '未分类') {
          seed.category = extracted.category;
          changed = true;
        }
        if (extracted.scenarios && extracted.scenarios.length > 0 &&
            !(extracted.scenarios.length === 1 && extracted.scenarios[0] === '未分类')) {
          seed.scenarios = extracted.scenarios;
          changed = true;
        }
        // 修复乱码的激活方式
        if (!seed.activation || !seed.activation.detail || seed.activation.detail.includes('?')) {
          seed.activation = extracted.activation || {
            mode: scanner.guessMode(seed.type),
            detail: scanner.guessDetail(seed.type, seed.name)
          };
          changed = true;
        }
        if (changed) updated++;
      } catch (e) {
        // skip files that can't be read
      }
    }

    current.updatedAt = new Date().toISOString();
    writeSeeds(current);
    res.json({ ok: true, updated, total: current.seeds.length });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
