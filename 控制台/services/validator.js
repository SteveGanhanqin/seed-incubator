const fs = require('fs');
const path = require('path');

const FORESTS_DIR = path.join(__dirname, '..', 'data', 'forests');

function readAllForests() {
  if (!fs.existsSync(FORESTS_DIR)) return [];
  return fs.readdirSync(FORESTS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(FORESTS_DIR, f), 'utf-8')));
}

/**
 * 检查启动词是否与其他森林冲突
 * @param {string[]} triggerWords - 待检查的启动词
 * @param {string|null} excludeId - 排除的森林 ID（编辑自身时用）
 * @returns {{ valid: boolean, conflicts: Array<{word: string, forest: string}> }}
 */
function checkUnique(triggerWords, excludeId) {
  const forests = readAllForests();
  const conflicts = [];

  for (const word of triggerWords) {
    const w = word.trim().toLowerCase();
    for (const forest of forests) {
      if (excludeId && forest.id === excludeId) continue;
      if (!forest.triggerWords) continue;
      for (const existing of forest.triggerWords) {
        if (existing.trim().toLowerCase() === w) {
          conflicts.push({ word: word.trim(), forest: forest.name });
          break;
        }
      }
    }
  }

  return { valid: conflicts.length === 0, conflicts };
}

module.exports = { checkUnique };
