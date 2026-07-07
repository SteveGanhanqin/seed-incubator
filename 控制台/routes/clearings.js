const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', 'data', 'clearings.json');
const SEEDS_FILE = path.join(__dirname, '..', 'data', 'seeds.json');

function readClearings() {
  if (!fs.existsSync(DATA_FILE)) return { version: '1.1', updatedAt: null, clearings: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function readSeeds() {
  if (!fs.existsSync(SEEDS_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(SEEDS_FILE, 'utf-8'));
  return data.seeds || [];
}

// 将种子名称映射为完整种子信息
function enrichSeeds(seedNames) {
  if (!seedNames || seedNames.length === 0) return [];
  const allSeeds = readSeeds();
  return seedNames
    .map(name => allSeeds.find(s => s.name === name))
    .filter(Boolean)
    .map(s => ({ id: s.id, name: s.name, type: s.type, desc: s.desc, category: s.category }));
}

// GET /api/clearings — 获取所有场景
router.get('/', (req, res) => {
  const data = readClearings();
  let clearings = data.clearings;

  const { scenario } = req.query;
  if (scenario) {
    clearings = clearings.filter(c => c.scenarios && c.scenarios.includes(scenario));
  }

  res.json({ version: data.version, updatedAt: data.updatedAt, total: clearings.length, clearings });
});

// GET /api/clearings/:id — 获取单个场景详情（含推荐种子完整信息）
router.get('/:id', (req, res) => {
  const data = readClearings();
  const clearing = data.clearings.find(c => c.id === req.params.id);
  if (!clearing) return res.status(404).json({ ok: false, error: '场景不存在' });

  res.json({
    ...clearing,
    seedsDetail: enrichSeeds(clearing.recommendedSeeds)
  });
});

module.exports = router;
