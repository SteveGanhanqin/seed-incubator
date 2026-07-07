# 种子计划 — 执行日志

## 2026-06-22 ~ 2026-06-23：立项 + Phase 1-3

### 立项
- 项目命名「种子计划」，理念：从种子长成大树
- 创建项目目录 `D:\项目\种子计划\`
- 生成《组件清点清单》，逐项勾选确认保留/归档策略
- 讨论确认清理策略（激进清理，保留可找回）、优先级、节奏

### Phase 1：审计与清理 ✅
| 操作 | 清理前 | 清理后 |
|------|--------|--------|
| Rules | 86 文件 | 27 文件 |
| Agents | 129 文件 | 43 文件 |
| Skills | 109 目录 | 51 目录 |
| Commands | 150 文件 | 16 文件 |

额外修复：
- settings.json：模型名 `deepseek-v4-pro[1m]` → `deepseek-v4-pro`（ANSI 乱码清除）
- settings.json：移除 matebook 14 幽灵 PATH
- settings.local.json：1601→1250 行，351 条 matebook 残留全部清除

### Phase 2：核心基建 ✅
- 激活 OpenVision MCP Server（图片分析能力）
- API key 放入 .env 而非硬编码
- 更新 active_skills：3 → 9 个，匹配实际技术栈
- 更新 session-start-context.txt：覆盖 7 个活跃项目 + 种子计划
- 确认 SessionStart hook 转义逻辑正确（之前误判）

### Phase 3：项目级配置 ✅
为 5 个项目创建 CLAUDE.md + .claude/settings.json：
1. **第一课** — React+NestJS+Prisma，Phase 1 完成待部署
2. **点点学** — Electron 学习追踪器，含完整学习流程说明
3. **任务手术刀** — Electron 需求拆解工具，WBS 方法论
4. **出口管制助手** — React+FastAPI，68 条合规规则
5. **CultivationIdle** — Expo 52，保留 @AGENTS.md 引用

### 保留的组件清单
- **Rules**: common/ + typescript/ + python/ + java/ + task-scalpel.md + README.md
- **Agents**: 通用开发 16 + Java 2 + 分布式 3 + Swarm 5 + GitHub 11 + 特殊 7 = 44
- **Skills**: C1 通用 20 + C2 Java 2 + C3 平台 17 + C4 其他 12 = 51
- **Commands**: plan, code-review, verify, docs, resume/save-session, update-*, write/execute-plan, sessions, tdd, context-budget, checkpoint, claw

### Phase 3.5：生态矩阵应用 ✅
- 基于 Phase 1-3 的审计结果，创建《Claude Code 生态矩阵》
- 单文件 HTML 应用：`D:\项目\种子计划\生态矩阵\index.html`
- 涵盖全部 136 个活跃组件（27 Rules + 42 Agents + 51 Skills + 16 Commands）
- 四个维度：类型、应用场景、作用说明、启用方式
- 功能：搜索、类型筛选、场景筛选、折叠展开、详情弹窗
- 17 个场景标签：日常编码、代码审查、项目规划、测试、安全审计、调试排错、文档维护、部署运维、项目管理、数据库、API开发、构建修复、多Agent协作、Git工作流、学习成长、移动开发、数据分析

### Phase 4 重新规划：种子孵化器 🔜
- 系统正式命名为「种子孵化器」
- 两大前端模块：🌱 种子库 + 🌳 森林
- 同步引擎不是独立模块，是种子库内的🔄同步按钮
- 命名体系：种子 → 种子库 → 培育 → 森林 → 播种（写入 SKILL.md）
- 原 Phase 4-6 合并为统一方案，技术栈 Node.js + Express + 原生前端 + JSON
- 数据文件：`data/seeds.json` + `data/forests/*.json`

### 设计文档清单
| 文档 | 路径 | 内容 |
|------|------|------|
| PRD | `docs/PRD.md` | 产品定位、种子库/森林/运行时三大模块、用户故事 |
| 总体方案 | `docs/总体方案.md` | 系统架构、技术选型、3 条数据流 |
| 详细设计 | `docs/详细设计.md` | 数据模型、9 个 API、3 个服务、前端布局 |
| 控制台 CLAUDE.md | `控制台/CLAUDE.md` | 编码规范、目录结构 |
| 项目 CLAUDE.md | `CLAUDE.md` | 项目入口索引 |

### Phase 4.1-4.2：Express 骨架 + 前端重设计 ✅
- 15 个后端文件，Express API 全部正常运行
- 126 颗种子数据迁移入库
- 前端经历两轮迭代：基础表格 → Apple 风格侧边栏布局
- 配色：嫩绿主题 (#edf5e8)，字体：微软雅黑
- 种子库：卡片式分组折叠 + 表头 + 应用场景列 + 右侧详情滑出面板
- 森林：卡片网格布局 + 弹窗编辑器 + 拖拽排序流水线

### 待修细节
- [ ] 启用方式列内容过长时截断显示
- [ ] 森林编辑器种子选择器搜索功能
- [ ] 首次启动时自动创建 scene-runner Skill 目录
- [ ] 种子详情面板支持编辑元数据
- [ ] 响应式适配（移动端）

### Phase 4.3-4.5 ✅ 完成于 2026-07-06
- [x] 培育首个森林「计划森林」— planner → plan → writing-plans → executing-plans
- [x] 修复播种路径：`~/.claude/skills/scene-runner/SKILL.md`，任何项目可触发
- [x] 修复森林编辑器种子选择器 bug（死 checkbox → 点击添加 + 搜索过滤 + 编辑回显）
- [x] 启动词「先来做个计划」已验证在 CC 中注册

### 2026-07-06：种子选择器修复 + 播种链路打通
- 种子选择器从"30 条限制 + 无搜索 + 死 checkbox"改为"全量 + 搜索 + 点击添加"
- 播种目标从项目 skills/ 改为 ~/.claude/skills/（方案 A）
- 首个森林「计划森林」创建并运行，验证了完整闭环
- TRAE 大赛线正式关闭

### 2026-07-06：V2 规划启动
- 使用自己的「计划森林」完成 V2 规划
- 五模块架构定稿：种子库 → 开垦 → 森林 + 种子商店 + 进货森林
- 实施优先级：开垦 → 种子商店 → 进货森林
- 文档升级：PRD、总体方案、详细设计 → v2.0
- 新增 CHANGELOG.md
- Phase 1 开垦层：新增 4 文件 + 修改 3 文件，5 类预设场景

### 2026-07-06：Phase 2-3 种子商店 + 进货森林 ✅
- 🌐 种子商店：新增 store.json + store.js + 前端视图，支持浏览/搜索/安装
- 🛒 进货森林：启动词「咱们该进货了」，流水线 planner → code-reviewer → writing-plans
- 🔧 同步扫描器修复：YAML多行解析、子目录前缀命名、元数据刷新端点
- 📝 41颗种子英文描述 → 中文，种子库251颗全部中文化
- V2 五模块全部实现：种子库 + 开垦 + 森林 + 种子商店 + 进货森林
