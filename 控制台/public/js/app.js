/**
 * 种子孵化器 — 主应用 (Apple-inspired)
 */
(function () {
  'use strict';

  // ==================== 状态 ====================
  let seeds = [];
  let forests = [];
  let activeScenarios = new Set();
  const SCENARIOS = [
    '日常编码','代码审查','项目规划','测试','安全审计','调试排错',
    '文档维护','部署运维','项目管理','数据库','API开发','构建修复',
    '多Agent协作','Git工作流','学习成长','移动开发','数据分析'
  ];

  // ==================== 工具 ====================
  const actLabels = { auto:'🟢 自动', manual:'🔵 手动', context:'🟠 上下文', internal:'🟣 内部' };
  const typeIcon = { rule:'📋', agent:'🤖', skill:'⚡', command:'⌨️', workflow:'🔧' };
  const typeLabel = { rule:'Rules', agent:'Agents', skill:'Skills', command:'Commands', workflow:'Workflows' };

  function esc(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  // ==================== 导航 ====================
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
      document.getElementById('view-' + btn.dataset.view).classList.add('active');
      if (btn.dataset.view === 'clearings') loadClearings();
      if (btn.dataset.view === 'forests') loadForests();
      if (btn.dataset.view === 'store') loadStore();
    });
  });

  // ==================== 种子库 ====================
  async function loadSeeds() {
    try {
      const data = await api.get('/api/seeds');
      seeds = data.seeds;
      document.getElementById('seed-count-nav').textContent = seeds.length;
      renderChips();
      renderSeeds();
    } catch (err) {
      console.error(err);
    }
  }

  function renderChips() {
    const container = document.getElementById('scenario-chips');
    container.innerHTML = SCENARIOS.map(s =>
      `<span class="chip${activeScenarios.has(s)?' active':''}" data-s="${s}">${s}</span>`
    ).join('');
    container.querySelectorAll('.chip').forEach(c => {
      c.addEventListener('click', () => {
        if (activeScenarios.has(c.dataset.s)) activeScenarios.delete(c.dataset.s);
        else activeScenarios.add(c.dataset.s);
        renderChips();
        renderSeeds();
      });
    });
  }

  function renderSeeds() {
    const typeFilter = document.getElementById('seed-type-filter').value;
    const searchQ = document.getElementById('seed-search').value.toLowerCase();

    let filtered = seeds;
    if (typeFilter) filtered = filtered.filter(s => s.type === typeFilter);
    if (activeScenarios.size > 0)
      filtered = filtered.filter(s => s.scenarios && s.scenarios.some(sc => activeScenarios.has(sc)));
    if (searchQ)
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchQ) ||
        (s.desc||'').toLowerCase().includes(searchQ) ||
        (s.category||'').toLowerCase().includes(searchQ)
      );

    const groups = { rule:[], agent:[], skill:[], command:[], workflow:[] };
    filtered.forEach(s => { if (groups[s.type]) groups[s.type].push(s); });

    const hasFilter = typeFilter || activeScenarios.size > 0 || searchQ;
    const container = document.getElementById('seed-groups');
    let html = '';

    const order = ['rule','agent','skill','command','workflow'];
    for (const type of order) {
      const items = groups[type];
      if (items.length === 0) continue;
      html += `
        <div class="seed-group-card">
          <div class="group-header" data-toggle="group-${type}">
            <span class="arrow" id="arrow-group-${type}">${hasFilter ? '▼' : '▶'}</span>
            <span class="group-icon">${typeIcon[type]}</span>
            <span class="group-label">${typeLabel[type]}</span>
            <span class="group-count">${items.length} 颗种子</span>
          </div>
          <div class="seed-list${hasFilter ? '' : ' hidden'}" id="group-${type}">
            <div class="seed-row seed-header">
              <span>名称</span>
              <span>应用场景</span>
              <span>作用说明</span>
              <span>启用方式</span>
            </div>
            ${items.map(s => `
              <div class="seed-row" data-id="${s.id}" onclick="openDetail('${s.id}')">
                <span class="seed-name">${esc(s.name)}</span>
                <span class="seed-scenarios">${(s.scenarios||[]).slice(0,2).map(x=>`<span class="chip" style="font-size:10px;padding:2px 6px;cursor:default">${esc(x)}</span>`).join(' ')||'—'}</span>
                <span class="seed-desc">${esc(s.desc||'')}</span>
                <span class="seed-trigger">
                  <span class="act-tag ${s.activation?.mode||'manual'}">${actLabels[s.activation?.mode]||'手动'}</span>
                  ${esc((s.activation?.detail||'').substring(0,50))}
                </span>
              </div>
            `).join('')}
          </div>
        </div>`;
    }

    container.innerHTML = html || '<div class="empty-state"><p>没有匹配的种子</p></div>';
    document.getElementById('seed-counter').innerHTML = `
      显示 <strong>${filtered.length}</strong> 颗种子
      <button class="btn secondaryBtn smallBtn" id="btn-expand" style="margin-left:8px">📂 全部展开</button>
      <button class="btn secondaryBtn smallBtn" id="btn-collapse">📁 全部折叠</button>
    `;

    // 折叠交互
    container.querySelectorAll('.group-header').forEach(h => {
      h.addEventListener('click', () => {
        const list = document.getElementById(h.dataset.toggle);
        if (!list) return;
        const isHidden = list.classList.contains('hidden');
        list.classList.toggle('hidden');
        document.getElementById('arrow-' + h.dataset.toggle).textContent = isHidden ? '▼' : '▶';
      });
    });

    const btnE = document.getElementById('btn-expand');
    const btnC = document.getElementById('btn-collapse');
    if (btnE) btnE.addEventListener('click', () => {
      container.querySelectorAll('.seed-list').forEach(l => l.classList.remove('hidden'));
      container.querySelectorAll('.arrow').forEach(a => a.textContent = '▼');
    });
    if (btnC) btnC.addEventListener('click', () => {
      container.querySelectorAll('.seed-list').forEach(l => l.classList.add('hidden'));
      container.querySelectorAll('.arrow').forEach(a => a.textContent = '▶');
    });
  }

  document.getElementById('seed-search').addEventListener('input', renderSeeds);
  document.getElementById('seed-type-filter').addEventListener('change', renderSeeds);

  // ==================== 详情面板 ====================
  window.openDetail = function(id) {
    const s = seeds.find(x => x.id === id);
    if (!s) return;
    document.getElementById('detail-title').innerHTML = `${typeIcon[s.type]||''} ${esc(s.name)}`;
    document.getElementById('detail-body').innerHTML = `
      <div class="detail-field">
        <div class="detail-field-label">类型</div>
        <div class="detail-field-value"><span class="type-tag ${s.type}" style="font-size:12px;padding:3px 10px">${s.type}</span></div>
      </div>
      <div class="detail-field">
        <div class="detail-field-label">分类</div>
        <div class="detail-field-value">${esc(s.category||'—')}</div>
      </div>
      <div class="detail-field">
        <div class="detail-field-label">作用说明</div>
        <div class="detail-field-value">${esc(s.desc||'—')}</div>
      </div>
      <div class="detail-field">
        <div class="detail-field-label">应用场景</div>
        <div class="detail-field-value">${(s.scenarios||[]).map(x=>`<span class="chip" style="cursor:default;font-size:11px">${esc(x)}</span>`).join(' ')||'—'}</div>
      </div>
      <div class="detail-field">
        <div class="detail-field-label">启用方式</div>
        <div class="detail-field-value">
          <span class="act-tag ${s.activation?.mode||'manual'}">${actLabels[s.activation?.mode]||'手动'}</span>
          <br>${esc(s.activation?.detail||'—')}
        </div>
      </div>
    `;
    document.getElementById('detail-panel').classList.add('open');
    document.getElementById('detail-overlay').classList.add('show');
  };

  window.closeDetail = function() {
    document.getElementById('detail-panel').classList.remove('open');
    document.getElementById('detail-overlay').classList.remove('show');
  };

  // ==================== 同步 ====================
  document.getElementById('btn-sync').addEventListener('click', async () => {
    const dialog = document.getElementById('sync-dialog');
    const content = document.getElementById('sync-content');
    dialog.showModal();
    content.innerHTML = '<div class="empty-state"><p>🔍 正在扫描 CC 目录...</p></div>';
    document.getElementById('btn-sync-apply').style.display = 'none';

    try {
      const result = await api.post('/api/sync/scan');
      const d = result.diff;
      let h = '<div class="sync-stats">';
      h += `<div class="sync-stat new"><div class="stat-num">${d.new.length}</div><div class="stat-label">🟢 新发现</div></div>`;
      h += `<div class="sync-stat removed"><div class="stat-num">${d.removed.length}</div><div class="stat-label">🟡 已移除</div></div>`;
      h += `<div class="sync-stat ok"><div class="stat-num">${d.unchanged}</div><div class="stat-label">⚪ 未变化</div></div>`;
      h += '</div>';

      if (d.new.length > 0) {
        h += '<p style="font-weight:600;margin-bottom:8px">🟢 新发现的种子：</p><div class="sync-list">';
        d.new.forEach(item => {
          h += `<label><input type="checkbox" checked data-add="${item.type}:${item.name}"> <span class="type-tag ${item.type}">${item.type}</span> ${esc(item.name)} — ${esc((item.desc||'').substring(0,60))}</label>`;
        });
        h += '</div>';
      }
      if (d.removed.length > 0) {
        h += '<p style="font-weight:600;margin:12px 0 8px">🟡 已不在目录中：</p><div class="sync-list">';
        d.removed.forEach(item => {
          h += `<label><input type="checkbox" checked data-archive="${item.id}"> <span class="type-tag ${item.type}">${item.type}</span> ${esc(item.name)}</label>`;
        });
        h += '</div>';
      }
      if (d.new.length === 0 && d.removed.length === 0) {
        h += '<div class="empty-state"><p>✅ 种子库已是最新</p></div>';
      }

      content.innerHTML = h;

      if (d.new.length > 0 || d.removed.length > 0) {
        const btn = document.getElementById('btn-sync-apply');
        btn.style.display = '';
        btn.onclick = async () => {
          const add = [];
          content.querySelectorAll('[data-add]:checked').forEach(cb => {
            const [type, name] = cb.dataset.add.split(':');
            const f = d.new.find(x => x.type === type && x.name === name);
            if (f) add.push(f);
          });
          const archive = [];
          content.querySelectorAll('[data-archive]:checked').forEach(cb => archive.push(cb.dataset.archive));

          try {
            const res = await api.post('/api/sync/apply', { add, archive });
            alert(`✅ 同步完成！新增 ${res.added} 颗，归档 ${res.archived} 颗`);
            dialog.close();
            loadSeeds();
          } catch (err) {
            alert('❌ ' + err.message);
          }
        };
      }
    } catch (err) {
      content.innerHTML = `<div class="empty-state"><p>❌ ${esc(err.message)}</p></div>`;
    }
  });

  // ==================== 开垦 ====================
  let clearings = [];

  async function loadClearings() {
    try {
      const data = await api.get('/api/clearings');
      clearings = data.clearings;
      document.getElementById('clearing-count-nav').textContent = clearings.length;
      renderClearings();
    } catch (err) {
      console.error(err);
    }
  }

  function renderClearings() {
    const grid = document.getElementById('clearing-grid');
    grid.innerHTML = clearings.map(c => `
      <div class="clearing-card">
        <div class="clearing-card-header">
          <span class="clearing-icon">${c.icon||'🏗️'}</span>
          <div>
            <h3>${esc(c.name)}</h3>
            <p class="clearing-desc">${esc(c.description)}</p>
          </div>
        </div>
        <div class="clearing-triggers">
          ${(c.triggers||[]).map(t => `<code>${esc(t)}</code>`).join('')}
        </div>
        <div class="clearing-process">
          <span class="clearing-process-label">典型流程</span>
          <div class="process-steps">
            ${(c.process||[]).map((step, i) => `
              <span class="process-step"><span class="step-dot">${i+1}</span>${esc(step)}</span>
              ${i < (c.process||[]).length - 1 ? '<span class="process-arrow">→</span>' : ''}
            `).join('')}
          </div>
        </div>
        <div class="clearing-seeds">
          <span class="clearing-seeds-label">推荐种子</span>
          ${(c.recommendedSeeds||[]).length > 0
            ? c.recommendedSeeds.map(name => {
                const s = seeds.find(x => x.name === name);
                return s ? `<span class="chip" style="cursor:default;font-size:11px">${typeIcon[s.type]||''} ${esc(s.name)}</span>` : '';
              }).join('')
            : '<span style="color:var(--text-tertiary);font-size:12px">暂未配置</span>'}
        </div>
        <div class="clearing-actions">
          <button class="btn primaryBtn smallBtn" onclick="openForestFromClearing('${c.id}')">🌳 基于此场景创建森林</button>
        </div>
      </div>
    `).join('');
  }

  window.openForestFromClearing = function(clearingId) {
    const c = clearings.find(x => x.id === clearingId);
    if (!c) return;

    // 构建预填的 pipeline 步骤
    const pipeline = (c.recommendedSeeds||[]).map((name, i) => {
      const s = seeds.find(x => x.name === name);
      return { order: i + 1, type: s ? s.type : 'agent', name: name, prompt: '' };
    });

    // 如果没有推荐种子，用 process 步骤填充空白 pipeline
    const finalPipeline = pipeline.length > 0 ? pipeline :
      (c.process||[]).map((step, i) => ({ order: i + 1, type: 'agent', name: '', prompt: step }));

    const prefill = {
      name: c.name,
      icon: c.icon,
      description: c.description,
      triggerWords: c.triggers || [],
      pipeline: finalPipeline
    };

    openForestEditor(null, prefill);
  };

  // ==================== 森林 ====================
  async function loadForests() {
    try {
      const data = await api.get('/api/forests');
      forests = data.forests;
      document.getElementById('forest-count-nav').textContent = forests.length;
      renderForests();
    } catch (err) {
      console.error(err);
    }
  }

  function renderForests() {
    const grid = document.getElementById('forest-grid');
    if (forests.length === 0) {
      grid.innerHTML = '<div class="empty-state"><div class="icon">🌳</div><p>还没有森林</p><p style="font-size:13px;color:var(--text-tertiary)">点击「＋ 培育新森林」创建第一个场景</p></div>';
      return;
    }
    grid.innerHTML = forests.map(f => `
      <div class="forest-card">
        <div class="card-icon">${f.icon||'🌳'}</div>
        <h3>${esc(f.name)}</h3>
        <div class="card-meta">${f.pipeline?.length||0} 颗种子 · ${f.triggerWords?.length||0} 个启动词</div>
        <div class="card-triggers">${(f.triggerWords||[]).map(w => `<code>${esc(w)}</code>`).join('')}</div>
        <div class="card-actions">
          <button class="btn secondaryBtn smallBtn" onclick="event.stopPropagation();editForest('${f.id}')">✏️ 编辑</button>
          <button class="btn dangerBtn smallBtn" onclick="event.stopPropagation();deleteForest('${f.id}')">🗑️ 删除</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('btn-new-forest').addEventListener('click', () => openForestEditor());

  function showClearingPicker() {
    // 先加载开垦数据
    api.get('/api/clearings').then(data => {
      clearings = data.clearings;
      const html = `
        <div style="max-height:50vh;overflow-y:auto">
          <p style="margin-bottom:12px;color:var(--text-secondary);font-size:13px">选择一个场景模板，将自动预填森林名称、启动词和推荐种子：</p>
          ${clearings.map(c => `
            <div class="clearing-pick-item" onclick="document.getElementById('clearing-pick-dialog').close();openForestFromClearing('${c.id}')">
              <span style="font-size:24px">${c.icon||'🏗️'}</span>
              <div style="flex:1">
                <strong>${esc(c.name)}</strong>
                <small style="color:var(--text-secondary);display:block">${esc(c.description)}</small>
                <small style="color:var(--text-tertiary)">${(c.recommendedSeeds||[]).length} 个推荐种子 · ${(c.process||[]).length} 个流程步骤</small>
              </div>
              <span style="color:var(--accent)">→</span>
            </div>
          `).join('')}
        </div>
      `;
      const dialog = document.createElement('dialog');
      dialog.id = 'clearing-pick-dialog';
      dialog.innerHTML = `
        <div class="dialog-header">
          <h3>📋 从场景模板创建森林</h3>
          <button class="btn-close" onclick="this.closest('dialog').close()">✕</button>
        </div>
        <div class="dialog-body">${html}</div>
      `;
      document.body.appendChild(dialog);
      dialog.showModal();
      dialog.addEventListener('close', () => dialog.remove());
    }).catch(err => {
      console.error(err);
    });
  }

  function openForestEditor(forest, prefill) {
    const dialog = document.getElementById('forest-dialog');
    const body = document.getElementById('forest-dialog-body');
    const isEdit = !!forest;
    const isFromClearing = !!prefill;
    document.getElementById('forest-dialog-title').textContent = isEdit ? '✏️ 编辑森林' : (isFromClearing ? '🌳 从场景模板创建森林' : '🌳 培育新森林');

    // 合并数据：编辑优先用已有数据，否则用 prefill，最后默认空
    const data = forest || prefill || {};
    const pipeline = data.pipeline || [{ order: 1, type: 'agent', name: '', prompt: '' }];

    // 显示/隐藏"从场景模板创建"按钮（仅新建且不是从场景模板创建的才显示）
    document.getElementById('btn-from-clearing').style.display = (!isEdit && !isFromClearing) ? '' : 'none';

    body.innerHTML = `
      <div class="form-group">
        <label>森林名称</label>
        <input type="text" id="f-name" value="${esc(data.name||'')}" placeholder="例如：安全上线检查">
      </div>
      <div class="form-group">
        <label>图标</label>
        <input type="text" id="f-icon" value="${esc(data.icon||'🌳')}" placeholder="emoji 图标">
      </div>
      <div class="form-group">
        <label>启动词（一行一个）</label>
        <textarea id="f-triggers" placeholder="准备上线了&#10;要发布新版本">${(data.triggerWords||[]).join('\n')}</textarea>
      </div>
      <div class="form-group">
        <label>描述</label>
        <input type="text" id="f-desc" value="${esc(data.description||'')}" placeholder="简要描述">
      </div>
      <div class="form-group">
        <label>流水线步骤</label>
        <div id="pipeline-steps">
          ${pipeline.map((p,i) => `
            <div class="pipeline-step">
              <span class="step-num">${i+1}</span>
              <select class="p-type">
                <option value="agent" ${p.type==='agent'?'selected':''}>🤖 Agent</option>
                <option value="skill" ${p.type==='skill'?'selected':''}>⚡ Skill</option>
                <option value="workflow" ${p.type==='workflow'?'selected':''}>🔧 Workflow</option>
              </select>
              <input type="text" class="p-name" value="${esc(p.name)}" placeholder="组件名称">
              <input type="text" class="p-prompt" value="${esc(p.prompt||'')}" placeholder="指令（可选）">
              <button class="btn secondaryBtn smallBtn" onclick="this.closest('.pipeline-step').remove()">✕</button>
            </div>
          `).join('')}
        </div>
        <button class="btn secondaryBtn smallBtn" style="margin-top:6px" id="btn-add-step">＋ 添加步骤</button>
      </div>
      <div class="form-group">
        <label>从种子库快速选择（点击种子即可添加到流水线）</label>
        <input type="text" id="picker-search" placeholder="搜索种子..." style="margin-bottom:8px">
        <div class="seed-picker" id="seed-picker">
          ${(() => {
            const pickerSeeds = seeds.filter(s => s.type==='agent'||s.type==='skill');
            const pipelineNames = new Set(pipeline.map(p => p.name).filter(Boolean));
            return pickerSeeds.map(s => {
              const inPipe = pipelineNames.has(s.name);
              return `<label class="picker-item${inPipe?' in-pipeline':''}" data-name="${esc(s.name)}" data-type="${s.type}" title="${esc(s.desc||'')}">
                <span class="type-tag ${s.type}">${s.type}</span> ${esc(s.name)}
                <small style="color:var(--text-tertiary);margin-left:auto">${esc((s.desc||'').substring(0,25))}</small>
                ${inPipe ? '<span class="added-badge">✓</span>' : '<span class="add-hint">＋</span>'}
              </label>`;
            }).join('');
          })()}
        </div>
      </div>
    `;

    document.getElementById('btn-add-step').addEventListener('click', () => {
      const container = document.getElementById('pipeline-steps');
      const idx = container.children.length + 1;
      const div = document.createElement('div');
      div.className = 'pipeline-step';
      div.innerHTML = `
        <span class="step-num">${idx}</span>
        <select class="p-type">
          <option value="agent">🤖 Agent</option>
          <option value="skill">⚡ Skill</option>
          <option value="workflow">🔧 Workflow</option>
        </select>
        <input type="text" class="p-name" placeholder="组件名称">
        <input type="text" class="p-prompt" placeholder="指令（可选）">
        <button class="btn secondaryBtn smallBtn" onclick="this.closest('.pipeline-step').remove()">✕</button>
      `;
      container.appendChild(div);
    });

    // "从场景模板创建"按钮
    const btnFromClearing = document.getElementById('btn-from-clearing');
    if (btnFromClearing) {
      btnFromClearing.onclick = () => {
        dialog.close();
        showClearingPicker();
      };
    }

    // 种子选择器：搜索过滤
    document.getElementById('picker-search').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('#seed-picker .picker-item').forEach(item => {
        const name = (item.dataset.name || '').toLowerCase();
        const desc = (item.getAttribute('title') || '').toLowerCase();
        item.style.display = (!q || name.includes(q) || desc.includes(q)) ? '' : 'none';
      });
    });

    // 种子选择器：点击添加/移除种子
    document.getElementById('seed-picker').addEventListener('click', (e) => {
      const item = e.target.closest('.picker-item');
      if (!item) return;
      const name = item.dataset.name;
      const type = item.dataset.type;
      const isInPipeline = item.classList.contains('in-pipeline');

      if (isInPipeline) {
        // 从流水线中移除该种子
        const steps = document.querySelectorAll('#pipeline-steps .pipeline-step');
        let removed = false;
        steps.forEach(step => {
          if (removed) return;
          const pname = step.querySelector('.p-name');
          if (pname && pname.value.trim() === name) {
            step.remove();
            removed = true;
          }
        });
        item.classList.remove('in-pipeline');
        const badge = item.querySelector('.added-badge');
        const hint = item.querySelector('.add-hint');
        if (badge) { badge.remove(); }
        if (!hint) {
          const h = document.createElement('span');
          h.className = 'add-hint'; h.textContent = '＋';
          item.appendChild(h);
        }
      } else {
        // 优先填充空步骤，否则追加
        const steps = document.querySelectorAll('#pipeline-steps .pipeline-step');
        let filled = false;
        for (const step of steps) {
          const pname = step.querySelector('.p-name');
          if (pname && !pname.value.trim()) {
            pname.value = name;
            step.querySelector('.p-type').value = type;
            filled = true;
            break;
          }
        }
        if (!filled) {
          // 追加新步骤
          const container = document.getElementById('pipeline-steps');
          const idx = container.children.length + 1;
          const div = document.createElement('div');
          div.className = 'pipeline-step';
          div.innerHTML = `
            <span class="step-num">${idx}</span>
            <select class="p-type">
              <option value="agent" ${type==='agent'?'selected':''}>🤖 Agent</option>
              <option value="skill" ${type==='skill'?'selected':''}>⚡ Skill</option>
              <option value="workflow">🔧 Workflow</option>
            </select>
            <input type="text" class="p-name" value="${esc(name)}">
            <input type="text" class="p-prompt" placeholder="指令（可选）">
            <button class="btn secondaryBtn smallBtn" onclick="this.closest('.pipeline-step').remove()">✕</button>
          `;
          container.appendChild(div);
        }
        item.classList.add('in-pipeline');
        const hint = item.querySelector('.add-hint');
        if (hint) { hint.remove(); }
        if (!item.querySelector('.added-badge')) {
          const b = document.createElement('span');
          b.className = 'added-badge'; b.textContent = '✓';
          item.appendChild(b);
        }
      }
    });

    dialog.showModal();

    document.getElementById('btn-forest-save').onclick = async () => {
      const name = document.getElementById('f-name').value.trim();
      const icon = document.getElementById('f-icon').value.trim();
      const triggerText = document.getElementById('f-triggers').value.trim();
      const description = document.getElementById('f-desc').value.trim();

      if (!name) return alert('请输入森林名称');
      if (!triggerText) return alert('请至少输入一个启动词');

      const triggerWords = triggerText.split('\n').map(t => t.trim()).filter(Boolean);
      const steps = document.querySelectorAll('#pipeline-steps .pipeline-step');
      const pipeline = [];
      steps.forEach((step, i) => {
        const type = step.querySelector('.p-type').value;
        const pname = step.querySelector('.p-name').value.trim();
        if (pname) pipeline.push({
          order: i + 1,
          type,
          name: pname,
          prompt: step.querySelector('.p-prompt').value.trim()
        });
      });

      if (pipeline.length === 0) return alert('流水线至少需要一个步骤');

      const payload = { name, icon: icon || '🌳', triggerWords, description, pipeline };
      try {
        if (isEdit) await api.put(`/api/forests/${forest.id}`, payload);
        else await api.post('/api/forests', payload);
        dialog.close();
        loadForests();
      } catch (err) {
        alert('❌ 保存失败: ' + err.message);
      }
    };
  }

  window.editForest = function(id) {
    const f = forests.find(x => x.id === id);
    if (f) openForestEditor(f);
  };

  window.deleteForest = async function(id) {
    const f = forests.find(x => x.id === id);
    if (!f || !confirm(`确定删除「${f.name}」？`)) return;
    try {
      await api.del(`/api/forests/${id}`);
      loadForests();
    } catch (err) {
      alert('❌ ' + err.message);
    }
  };

  // ==================== 种子商店 ====================
  let storeItems = [];

  async function loadStore() {
    try {
      const data = await api.get('/api/store');
      storeItems = data.items;
      document.getElementById('store-count-nav').textContent = storeItems.length;
      renderStore();
    } catch (err) {
      console.error(err);
    }
  }

  function renderStore() {
    const searchQ = (document.getElementById('store-search')?.value || '').toLowerCase();
    let items = storeItems;
    if (searchQ) {
      items = items.filter(s =>
        (s.name || '').toLowerCase().includes(searchQ) ||
        (s.description || '').toLowerCase().includes(searchQ)
      );
    }

    const groups = {};
    items.forEach(s => {
      const t = s.type || 'other';
      if (!groups[t]) groups[t] = [];
      groups[t].push(s);
    });

    const container = document.getElementById('store-groups');
    const typeOrder = ['agent', 'skill', 'mcp', 'rule', 'workflow', 'other'];

    if (items.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="icon">🌐</div><p>商店还是空的</p><p style="font-size:13px;color:var(--text-tertiary)">等进货森林上线后就可以搜罗好种子了</p></div>';
      document.getElementById('store-counter').innerHTML = '';
      return;
    }

    let html = '';
    for (const type of typeOrder) {
      const list = groups[type];
      if (!list || list.length === 0) continue;
      html += `<div class="seed-group-card">
        <div class="group-header">
          <span class="arrow" style="visibility:hidden">▼</span>
          <span class="group-icon">${typeIcon[type]||'📦'}</span>
          <span class="group-label">${typeLabel[type]||type}</span>
          <span class="group-count">${list.length} 个</span>
        </div>
        <div class="seed-list">
          ${list.map(s => `
            <div class="seed-row store-row">
              <span class="seed-name">${esc(s.name)}</span>
              <span class="seed-scenarios">${(s.compatibleScenarios||[]).map(x=>`<span class="chip" style="font-size:10px;padding:2px 6px;cursor:default">${esc(x)}</span>`).join(' ')||'—'}</span>
              <span class="seed-desc">${esc(s.description||'')}</span>
              <span class="store-source">
                ${s.source ? `<a href="https://${esc(s.source)}" target="_blank" class="store-link">${esc(s.source)}</a>` : '—'}
                ${s.stars ? ` ⭐${s.stars}` : ''}
              </span>
              <span class="store-action">
                ${s.installed
                  ? '<span class="installed-badge">✅ 已安装</span>'
                  : `<button class="btn primaryBtn smallBtn" onclick="installFromStore('${s.id}')">⬇ 安装</button>`}
              </span>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    container.innerHTML = html;
    document.getElementById('store-counter').innerHTML = `共 <strong>${items.length}</strong> 个种子`;
  }

  window.installFromStore = async function(storeId) {
    const item = storeItems.find(s => s.id === storeId);
    if (!item) return;

    try {
      // 将商店种子添加到本地种子库
      const seedsResp = await api.get('/api/seeds');
      const existingSeeds = seedsResp.seeds;
      const maxId = existingSeeds.reduce((max, s) => {
        const num = parseInt(s.id.replace('seed-', ''));
        return num > max ? num : max;
      }, 0);

      await api.put('/api/seeds', {
        seeds: [...existingSeeds, {
          id: `seed-${maxId + 1}`,
          type: item.type,
          name: item.name,
          category: item.category || '未分类',
          desc: item.description || '',
          scenarios: item.compatibleScenarios || ['未分类'],
          activation: { mode: 'manual', detail: '从商店安装' },
          sourcePath: item.source || '',
          status: 'active'
        }]
      });

      // 标记商店条目为已安装
      await api.patch(`/api/store/${storeId}`, { installed: true });
      item.installed = true;

      alert(`✅ 「${item.name}」已安装到种子库！`);
      renderStore();
      loadSeeds();
    } catch (err) {
      alert('❌ 安装失败: ' + err.message);
    }
  };

  document.getElementById('store-search')?.addEventListener('input', renderStore);

  // ==================== 初始化 ====================
  loadSeeds();
  loadForests();
})();
