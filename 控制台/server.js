const express = require('express');
const path = require('path');
const fs = require('fs');

const seedsRouter = require('./routes/seeds');
const clearingsRouter = require('./routes/clearings');
const forestsRouter = require('./routes/forests');
const storeRouter = require('./routes/store');
const syncRouter = require('./routes/sync');

const app = express();
const PORT = 3100;

// 确保数据目录存在
const dataDir = path.join(__dirname, 'data');
const forestsDir = path.join(dataDir, 'forests');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(forestsDir)) fs.mkdirSync(forestsDir, { recursive: true });

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API 路由
app.use('/api/seeds', seedsRouter);
app.use('/api/clearings', clearingsRouter);
app.use('/api/forests', forestsRouter);
app.use('/api/store', storeRouter);
app.use('/api/sync', syncRouter);

// 前端入口
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌱 种子孵化器已启动 → http://localhost:${PORT}`);
});
