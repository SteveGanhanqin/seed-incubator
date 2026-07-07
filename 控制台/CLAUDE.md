# 种子孵化器 — 控制台

> 最后更新：2026-06-24

## 定位

种子孵化器的 Web 应用部分。提供种子库（组件浏览/搜索/同步）和森林（场景编排/播种）两大模块。

## 目录

```
控制台/
├── server.js              ← Express 入口
├── package.json
├── routes/
│   ├── seeds.js           ← 种子库 API
│   ├── forests.js         ← 森林 API
│   └── sync.js            ← 同步 API
├── services/
│   ├── ccScanner.js       ← 扫描 CC 目录
│   ├── skillGenerator.js  ← 播种（生成 SKILL.md）
│   └── validator.js       ← 启动词校验
├── data/
│   ├── seeds.json         ← 种子库数据
│   └── forests/           ← 森林配置
├── scripts/
│   └── migrate.js         ← 一次性数据迁移
└── public/
    ├── index.html
    ├── css/app.css
    └── js/
        ├── app.js
        ├── api.js
        ├── seedView.js
        └── forestView.js
```

## 技术栈

- **后端**：Node.js + Express 4.x
- **前端**：原生 HTML/CSS/JS（零 npm 前端依赖）
- **数据**：JSON 文件（`data/` 目录）
- **端口**：3100

## 启动

```bash
npm install   # 首次
npm start     # http://localhost:3100
```

## 编码约定

- JavaScript ES2020+，CommonJS 模块
- async/await 风格
- API 响应格式：`{ ok: boolean, ...data }`
- 文件编码 UTF-8，JSON 缩进 2 空格
- 每个服务/路由文件 <200 行

## 隐喻命名

| 系统名 | 数据 | 操作 |
|--------|------|------|
| 种子孵化器 | 种子库 seeds.json | 浏览、搜索、同步 |
| | 森林 forests/ | 培育、编辑、播种 |

## 关联

- [PRD](../docs/PRD.md)
- [总体方案](../docs/总体方案.md)
- [详细设计](../docs/详细设计.md)
- [scene-runner Skill](../skills/scene-runner/SKILL.md)
