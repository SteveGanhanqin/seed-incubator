const fs = require('fs');
const path = require('path');
const os = require('os');

const SKILL_DIR = path.join(os.homedir(), '.claude', 'skills', 'scene-runner');
const SKILL_FILE = path.join(SKILL_DIR, 'SKILL.md');

/**
 * 播种：根据所有森林配置，生成/更新 scene-runner SKILL.md
 * @param {Array} forests - 所有森林的配置数组
 */
function sow(forests) {
  // 确保目录存在
  if (!fs.existsSync(SKILL_DIR)) {
    fs.mkdirSync(SKILL_DIR, { recursive: true });
  }

  // 收集所有启动词
  const allTriggers = [];
  for (const forest of forests) {
    if (forest.triggerWords) {
      allTriggers.push(...forest.triggerWords);
    }
  }

  // 去重并排序
  const uniqueTriggers = [...new Set(allTriggers)].sort();

  const content = `---
name: scene-runner
description: 种子孵化器运行时 — 启动词匹配 → 森林调度 → 流水线执行
triggers:
${uniqueTriggers.map(t => `  - "${t}"`).join('\n')}
---

# 🌳 Scene Runner — 种子孵化器运行时

当用户说出上面列出的任何一个启动词时，按以下流程执行：

## 第一步：匹配森林

读取 \`D:\\项目\\种子计划\\控制台\\data\\forests\\\` 目录下的所有 JSON 文件，找到 \`triggerWords\` 包含当前输入的森林。

如果匹配到多个森林，列出所有匹配的森林让用户选择。

## 第二步：展示执行计划

找到匹配的森林后，向用户展示：

> 🌳 检测到森林「{name}」— {description}
>
> 流水线将依次执行：
${forests.length > 0 ? forests.map((f, i) => {
  const steps = (f.pipeline || []).map((p, j) => `> ${j + 1}. ${p.type === 'agent' ? '🤖' : p.type === 'skill' ? '⚡' : '🔧'} ${p.name}${p.prompt ? ' — ' + p.prompt : ''}`).join('\\n');
  return `> \\n> **${i + 1}. ${f.icon || '🌳'} ${f.name}**\\n${steps}`;
}).join('\\n\\n') : '> （暂无森林配置，请先在种子孵化器控制台中创建）'}

请用户确认是否执行。**不要自动执行，必须等用户确认。**

## 第三步：顺序执行

用户确认后，按 \`pipeline\` 中定义的 \`order\` 顺序依次调用每个步骤：

- 如果 \`type\` 是 \`agent\`，使用 \\\`/agent {name}\\\` 调用，并传入 \`prompt\` 作为指令
- 如果 \`type\` 是 \`skill\`，激活对应的 Skill
- 如果 \`type\` 是 \`workflow\`，执行对应的 Workflow

每个步骤成功后再执行下一步。如果某一步失败，暂停并询问用户是否继续。

## 第四步：汇总报告

所有步骤执行完毕后，生成一份汇总报告：
- 森林名称和执行时间
- 每个步骤的执行状态（✅ 成功 / ❌ 失败 / ⏭️ 跳过）
- 关键输出摘要

---

> 🤖 此文件由种子孵化器控制台自动生成，请勿手动编辑。
> 修改森林配置请在控制台 http://localhost:3100 中操作。
`;

  fs.writeFileSync(SKILL_FILE, content, 'utf-8');
  return { path: SKILL_FILE, triggers: uniqueTriggers.length };
}

module.exports = { sow };
