const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const validator = require('../services/validator');
const skillGenerator = require('../services/skillGenerator');

const FORESTS_DIR = path.join(__dirname, '..', 'data', 'forests');

function readForests() {
  if (!fs.existsSync(FORESTS_DIR)) return [];
  return fs.readdirSync(FORESTS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(FORESTS_DIR, f), 'utf-8')))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function writeForest(forest) {
  const filePath = path.join(FORESTS_DIR, `${forest.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(forest, null, 2), 'utf-8');
}

function deleteForestFile(id) {
  const filePath = path.join(FORESTS_DIR, `${id}.json`);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

function generateId(name) {
  return name
    .replace(/[^\w一-鿿]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() || 'forest-' + Date.now();
}

// GET /api/forests
router.get('/', (req, res) => {
  const forests = readForests();
  res.json({ total: forests.length, forests });
});

// POST /api/forests — 创建
router.post('/', (req, res) => {
  const { name, icon, triggerWords, description, pipeline } = req.body;

  // 校验
  if (!name || !name.trim()) return res.status(400).json({ ok: false, error: '森林名称不能为空' });
  if (!triggerWords || triggerWords.length === 0) return res.status(400).json({ ok: false, error: '至少需要一个启动词' });
  if (!pipeline || pipeline.length === 0) return res.status(400).json({ ok: false, error: '流水线至少需要一个步骤' });

  // 启动词唯一性
  const v = validator.checkUnique(triggerWords, null);
  if (!v.valid) return res.status(409).json({ ok: false, error: '启动词冲突', conflicts: v.conflicts });

  const id = generateId(name);
  const forest = {
    id,
    name: name.trim(),
    icon: icon || '🌳',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    triggerWords,
    description: description || '',
    pipeline: pipeline.map((p, i) => ({ ...p, order: p.order || i + 1 }))
  };

  writeForest(forest);
  skillGenerator.sow(readForests());
  res.status(201).json({ ok: true, id });
});

// PUT /api/forests/:id — 更新
router.put('/:id', (req, res) => {
  const filePath = path.join(FORESTS_DIR, `${req.params.id}.json`);
  if (!fs.existsSync(filePath)) return res.status(404).json({ ok: false, error: '森林不存在' });

  const { name, icon, triggerWords, description, pipeline } = req.body;

  if (!name || !name.trim()) return res.status(400).json({ ok: false, error: '森林名称不能为空' });
  if (!triggerWords || triggerWords.length === 0) return res.status(400).json({ ok: false, error: '至少需要一个启动词' });
  if (!pipeline || pipeline.length === 0) return res.status(400).json({ ok: false, error: '流水线至少需要一个步骤' });

  const v = validator.checkUnique(triggerWords, req.params.id);
  if (!v.valid) return res.status(409).json({ ok: false, error: '启动词冲突', conflicts: v.conflicts });

  const forest = {
    id: req.params.id,
    name: name.trim(),
    icon: icon || '🌳',
    createdAt: JSON.parse(fs.readFileSync(filePath, 'utf-8')).createdAt,
    updatedAt: new Date().toISOString(),
    triggerWords,
    description: description || '',
    pipeline: pipeline.map((p, i) => ({ ...p, order: p.order || i + 1 }))
  };

  writeForest(forest);
  skillGenerator.sow(readForests());
  res.json({ ok: true });
});

// DELETE /api/forests/:id
router.delete('/:id', (req, res) => {
  const filePath = path.join(FORESTS_DIR, `${req.params.id}.json`);
  if (!fs.existsSync(filePath)) return res.status(404).json({ ok: false, error: '森林不存在' });

  deleteForestFile(req.params.id);
  skillGenerator.sow(readForests());
  res.json({ ok: true });
});

module.exports = router;
