const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const STORE_FILE = path.join(__dirname, '..', 'data', 'store.json');
const SEEDS_FILE = path.join(__dirname, '..', 'data', 'seeds.json');

function readStore() {
  if (!fs.existsSync(STORE_FILE)) return { version: '1.0', updatedAt: null, items: [] };
  return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
}

function writeStore(data) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function readSeeds() {
  if (!fs.existsSync(SEEDS_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(SEEDS_FILE, 'utf-8'));
  return data.seeds || [];
}

// GET /api/store — 获取商店种子列表
router.get('/', (req, res) => {
  const data = readStore();
  let items = data.items;

  const { search, type, scenario } = req.query;
  if (type) items = items.filter(s => s.type === type);
  if (scenario) items = items.filter(s => s.compatibleScenarios && s.compatibleScenarios.includes(scenario));
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q) ||
      (s.curatorNotes || '').toLowerCase().includes(q)
    );
  }

  // 补充本地安装状态
  const allSeeds = readSeeds();
  const installedNames = new Set(allSeeds.filter(s => s.status === 'active').map(s => `${s.type}:${s.name}`));
  items = items.map(item => ({
    ...item,
    installed: installedNames.has(`${item.type}:${item.name}`)
  }));

  res.json({ version: data.version, updatedAt: data.updatedAt, total: items.length, items });
});

// POST /api/store — 批量新增/更新（供进货森林使用）
router.post('/', (req, res) => {
  const { items: newItems } = req.body;
  if (!Array.isArray(newItems)) return res.status(400).json({ ok: false, error: 'items 必须是数组' });

  const data = readStore();
  const existingIds = new Set(data.items.map(s => s.id));

  let added = 0;
  let updated = 0;
  const maxId = data.items.reduce((max, s) => {
    const num = parseInt(s.id.replace('store-', ''));
    return num > max ? num : max;
  }, 0);

  for (const item of newItems) {
    if (existingIds.has(item.id)) {
      // 更新已有条目
      const idx = data.items.findIndex(s => s.id === item.id);
      data.items[idx] = { ...data.items[idx], ...item };
      updated++;
    } else {
      // 新增
      added++;
      data.items.push({
        id: item.id || `store-${String(maxId + added).padStart(3, '0')}`,
        ...item
      });
    }
  }

  data.updatedAt = new Date().toISOString();
  writeStore(data);
  res.json({ ok: true, added, updated, total: data.items.length });
});

// PATCH /api/store/:id — 更新单条
router.patch('/:id', (req, res) => {
  const data = readStore();
  const item = data.items.find(s => s.id === req.params.id);
  if (!item) return res.status(404).json({ ok: false, error: '条目不存在' });

  Object.assign(item, req.body);
  data.updatedAt = new Date().toISOString();
  writeStore(data);
  res.json({ ok: true });
});

// DELETE /api/store/:id — 删除条目
router.delete('/:id', (req, res) => {
  const data = readStore();
  const idx = data.items.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ ok: false, error: '条目不存在' });

  data.items.splice(idx, 1);
  data.updatedAt = new Date().toISOString();
  writeStore(data);
  res.json({ ok: true });
});

module.exports = router;
