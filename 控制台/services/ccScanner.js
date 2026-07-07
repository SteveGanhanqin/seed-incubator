const fs = require('fs');
const path = require('path');
const os = require('os');

const CC_DIR = path.join(os.homedir(), '.claude');

/**
 * 扫描单个目录，返回该目录下所有组件的基础信息
 */
function scanDir(dirPath, type, filePattern) {
  if (!fs.existsSync(dirPath)) return [];

  const results = [];
  const entries = fs.readdirSync(dirPath, { recursive: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry);
    if (!fs.statSync(fullPath).isFile()) continue;
    if (!filePattern.test(entry)) continue;

    // 构建唯一标识名（含子目录前缀，避免同名覆盖）
    const ext = path.extname(entry);
    const baseName = path.basename(entry, ext);
    const dirPart = path.dirname(entry);
    let name;
    if (type === 'skill') {
      // skills/plan/SKILL.md → name = plan（父目录名才是技能名）
      name = path.basename(dirPart);
    } else if (dirPart !== '.') {
      // rules/common/coding-style.md → common/coding-style
      name = dirPart.replace(/\\/g, '/') + '/' + baseName;
    } else {
      // agents/planner.md → planner（顶级文件直接取文件名）
      name = baseName;
    }

    const content = fs.readFileSync(fullPath, 'utf-8');
    const extracted = extractMeta(content, type);

    results.push({
      type,
      name,
      sourcePath: fullPath.replace(os.homedir(), '~'),
      category: extracted.category || '未分类',
      desc: extracted.desc || '',
      scenarios: extracted.scenarios || ['未分类'],
      activation: extracted.activation || { mode: guessMode(type), detail: guessDetail(type, name) }
    });
  }

  return results;
}

/**
 * 从文件内容提取元数据
 */
function extractMeta(content, type) {
  const result = {};

  // 尝试解析 YAML frontmatter
  const fmMatch = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (fmMatch) {
    const fm = fmMatch[1];

    // 解析 description（支持多行 YAML 语法：| 和 >）
    const descMatch = fm.match(/^description:\s*([|>])?\s*([^\n]*)/m);
    if (descMatch) {
      const blockType = descMatch[1]; // | or > or undefined
      const inlineVal = descMatch[2].trim();

      if (blockType && !inlineVal) {
        // 多行块标量：提取后续缩进的行
        const lines = fm.split('\n');
        let descStart = -1;
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].match(/^description:\s*[|>]/)) {
            descStart = i + 1;
            break;
          }
        }
        if (descStart >= 0) {
          const descLines = [];
          for (let i = descStart; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.replace(/^\s{2,}/, ''); // 移除缩进（至少2空格）
            if (trimmed === line && descLines.length > 0) break; // 非缩进行=结束
            if (trimmed === '') { descLines.push(''); continue; }
            descLines.push(trimmed);
          }
          const raw = descLines.join(blockType === '>' ? ' ' : '\n').trim();
          if (raw) result.desc = raw;
        }
      } else if (inlineVal) {
        // 单行值
        result.desc = inlineVal.replace(/^["']|["']$/g, '').trim();
      }
    }
  }

  // 回退：取第一个 # 标题后的第一段文字作为描述
  if (!result.desc) {
    const titleMatch = content.match(/^#\s+(.+)/m);
    if (titleMatch) {
      const afterTitle = content.split(titleMatch[0])[1];
      if (afterTitle) {
        const para = afterTitle.trim().split('\n\n')[0];
        if (para && para.length > 10 && para.length < 500) {
          result.desc = para.replace(/\n/g, ' ').trim();
        }
      }
    }
  }

  // 从路径推断分类
  if (content.includes('agent')) result.category = '通用开发';
  if (content.includes('reviewer')) result.category = '代码审查';
  if (content.includes('security')) {
    result.category = '安全';
    result.scenarios = ['安全审计'];
  }
  if (content.includes('test') || content.includes('TDD')) {
    result.scenarios = ['测试'];
  }

  return result;
}

function guessMode(type) {
  if (type === 'rule') return 'auto';
  if (type === 'command') return 'manual';
  return 'manual';
}

function guessDetail(type, name) {
  if (type === 'rule') return '自动加载，无需操作';
  if (type === 'command') return `手动输入 /${name}`;
  if (type === 'agent') return `手动输入 /agent ${name}`;
  if (type === 'skill') return '上下文匹配或手动调用';
  if (type === 'workflow') return '通过 Workflow 工具调用';
  return '手动调用';
}

const SCAN_TARGETS = [
  { type: 'agent', dir: path.join(CC_DIR, 'agents'), pattern: /\.md$/ },
  { type: 'skill', dir: path.join(CC_DIR, 'skills'), pattern: /SKILL\.md$/i },
  { type: 'rule', dir: path.join(CC_DIR, 'rules'), pattern: /\.md$/ },
  { type: 'command', dir: path.join(CC_DIR, 'commands'), pattern: /\.md$/ },
  { type: 'workflow', dir: path.join(CC_DIR, 'workflows'), pattern: /\.(js|md)$/ },
];

/**
 * 扫描全部 CC 目录
 */
async function scanAll() {
  const directories = {};
  let allFound = [];

  for (const target of SCAN_TARGETS) {
    const found = scanDir(target.dir, target.type, target.pattern);
    directories[target.type + 's'] = { path: target.dir.replace(os.homedir(), '~'), found: found.length };
    allFound = allFound.concat(found);
  }

  return { directories, found: allFound };
}

/**
 * 对比扫描结果和现有种子库
 */
async function diff(existingSeeds) {
  const { directories, found } = await scanAll();

  const existingNames = new Set(existingSeeds.map(s => `${s.type}:${s.name}`));
  const foundNames = new Set(found.map(f => `${f.type}:${f.name}`));

  const newItems = found.filter(f => !existingNames.has(`${f.type}:${f.name}`));
  const removedItems = existingSeeds.filter(s =>
    s.status === 'active' && !foundNames.has(`${s.type}:${s.name}`)
  );

  return {
    directories,
    new: newItems,
    removed: removedItems.map(s => ({ id: s.id, type: s.type, name: s.name })),
    unchanged: existingSeeds.length - removedItems.length
  };
}

module.exports = { scanAll, diff, extractMeta, guessMode, guessDetail };
