const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', 'data', 'seeds.json');

function readSeeds() {
  if (!fs.existsSync(DATA_FILE)) return { version: '1.0', updatedAt: null, seeds: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeSeeds(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// GET /api/seeds — 获取种子库（支持筛选）
router.get('/', (req, res) => {
  const data = readSeeds();
  let seeds = data.seeds;

  const { type, scenario, search, status } = req.query;
  if (type) seeds = seeds.filter(s => s.type === type);
  if (scenario) seeds = seeds.filter(s => s.scenarios && s.scenarios.includes(scenario));
  if (search) {
    const q = search.toLowerCase();
    seeds = seeds.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.desc && s.desc.toLowerCase().includes(q)) ||
      (s.category && s.category.toLowerCase().includes(q))
    );
  }
  if (status) seeds = seeds.filter(s => s.status === status);

  res.json({ version: data.version, updatedAt: data.updatedAt, total: seeds.length, seeds });
});

// PUT /api/seeds — 全量更新
router.put('/', (req, res) => {
  const { seeds } = req.body;
  if (!Array.isArray(seeds)) return res.status(400).json({ ok: false, error: 'seeds 必须是数组' });
  const data = { version: '1.0', updatedAt: new Date().toISOString(), seeds };
  writeSeeds(data);
  res.json({ ok: true, total: seeds.length });
});

// PATCH /api/seeds/:id — 更新单颗种子
router.patch('/:id', (req, res) => {
  const data = readSeeds();
  const seed = data.seeds.find(s => s.id === req.params.id);
  if (!seed) return res.status(404).json({ ok: false, error: '种子不存在' });

  const { desc, scenarios, category, status } = req.body;
  if (desc !== undefined) seed.desc = desc;
  if (scenarios !== undefined) seed.scenarios = scenarios;
  if (category !== undefined) seed.category = category;
  if (status !== undefined) seed.status = status;

  data.updatedAt = new Date().toISOString();
  writeSeeds(data);
  res.json({ ok: true });
});

module.exports = router;
