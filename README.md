# 🌱 种子孵化器

> Claude Code 生态的统一指挥中心。把分散的 Rules、Agents、Skills、Commands 集中管理，并组合成可一键触发的自动化流水线。

**隐喻：** 每一粒种子都是一个能力组件 → 存入种子库 → 组合培育 → 长成一片森林 → 一句启动词即可调用整片森林的力量。

---

## 模块

| 模块 | 隐喻 | 做什么 |
|------|------|--------|
| 🌱 **种子库** | 组件目录 | 浏览、搜索、筛选全部 CC 组件；🔄一键同步发现新种子 |
| 🏗️ **开垦** | 场景模板 | 5 类预设高频场景，提供推荐种子组合，一键创建森林 |
| 🌳 **森林** | 流水线编排 | 拖拽排序组件 → 设置启动词 → 保存时自动播种到 CC Skill |
| 🌐 **种子商店** | 外部种子目录 | 浏览社区好种子，一键安装到本地种子库 |
| 🛒 **进货森林** | 自动寻种 | 启动词"咱们该进货了"，搜索 GitHub → 质量评估 → 写入商店 |

---

## 快速开始

```bash
# 克隆仓库
git clone <repo-url> 种子计划
cd 种子计划/控制台

# 安装依赖
npm install

# 启动
npm start
# → 浏览器打开 http://localhost:3100
```

### 首次使用

1. 打开浏览器访问 `http://localhost:3100`
2. 切换到「🌱 种子库」标签
3. 点击「🔄 同步」按钮——系统会扫描你本机的 `~/.claude/` 目录，自动发现你的 Rules、Agents、Skills、Commands
4. 勾选确认后入库，种子库就建好了
5. 去「🏗️ 开垦」看看预设场景，或者直接去「🌳 森林」创建你的第一条流水线

> **注意：** 仓库不带任何种子数据。每个人的 CC 生态不同，请通过同步按钮导入你自己的组件。

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 运行时 | Node.js ≥ 18 LTS |
| Web 框架 | Express 4.x |
| 前端 | 原生 HTML/CSS/JS（零 npm 前端依赖） |
| 数据存储 | 本地 JSON 文件 |
| CC 集成 | Custom Skill（scene-runner） |

---

## 项目结构

```
种子计划/
├── docs/                      # 设计文档
│   ├── PRD.md                 # 产品需求文档
│   ├── 总体方案.md              # 系统架构
│   ├── 详细设计.md              # 数据模型 + API 设计
│   └── 竞品分析.md              # 同类工具对比
├── 控制台/                     # Web 应用
│   ├── server.js              # Express 入口（端口 3100）
│   ├── routes/                # API 路由
│   │   ├── seeds.js           # 种子库 CRUD
│   │   ├── clearings.js       # 开垦层
│   │   ├── forests.js         # 森林 CRUD + 播种
│   │   ├── store.js           # 种子商店
│   │   └── sync.js            # CC 目录同步
│   ├── services/              # 核心服务
│   │   ├── ccScanner.js       # 扫描 ~/.claude/ 目录
│   │   ├── skillGenerator.js  # 生成 SKILL.md（播种）
│   │   └── validator.js       # 启动词唯一性校验
│   ├── data/                  # 本地数据（gitignore，用户自建）
│   └── public/                # 前端
├── skills/scene-runner/       # CC Skill：启动词 → 森林调度
├── CHANGELOG.md
└── journal.md                 # 开发日志
```

---

## 文档

- [产品需求文档 (PRD)](docs/PRD.md)
- [总体方案](docs/总体方案.md)
- [详细设计](docs/详细设计.md)
- [更新日志](CHANGELOG.md)
- [开发日志](journal.md)

---

## 许可证

MIT
