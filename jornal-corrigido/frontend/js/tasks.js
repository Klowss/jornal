// ═══════════════════════════════════════
//  TASKS — com chamadas à API Laravel
// ═══════════════════════════════════════
function renderTasks() {
  const fb    = document.getElementById('task-filter-bar');
  const tsSub = document.getElementById('tasks-sub');

  if (!can('seeAllTasks')) {
    fb.style.display = 'none';
    tsSub.textContent = 'Suas demandas atribuídas';
    // membros: filtrar por assigned_to_id
    const myTasks = tasks.filter(t => t.assigned_to_id == CU.id || t.assignedTo === CU.name);
    renderKanban(myTasks, true);
    return;
  }

  fb.style.display = 'flex';
  tsSub.textContent = taskFilter === 'all' ? 'Todas as equipes' : (TEAMS[taskFilter]?.name || '');
  const filters = [{key:'all', label:'Todos'}, ...Object.keys(TEAMS).map(k => ({key:k, label:TEAMS[k].name}))];
  fb.innerHTML = filters.map(f => {
    const isA = taskFilter === f.key;
    const tc = TEAMS[f.key];
    if (isA && tc) return `<button onclick="setFilter('${f.key}')" class="btn btn-sm" style="border:1.5px solid ${tc.color};background:${tc.bg};color:${tc.color};">${f.label}</button>`;
    if (isA) return `<button onclick="setFilter('${f.key}')" class="btn btn-dark btn-sm">${f.label}</button>`;
    return `<button onclick="setFilter('${f.key}')" class="btn btn-outline-secondary btn-sm bg-white">${f.label}</button>`;
  }).join('');

  const filtered = taskFilter === 'all' ? tasks : tasks.filter(t => t.team === taskFilter);
  renderKanban(filtered, true);
}

function renderKanban(list, editable) {
  ['todo','doing','done'].forEach(status => {
    const col  = document.getElementById('col-' + status);
    const cnt  = document.getElementById('cnt-' + status);
    const items = list.filter(t => t.status === status);
    cnt.textContent = items.length;
    if (!items.length) { col.innerHTML = '<div class="empty"><p>Nenhuma tarefa</p></div>'; return; }
    col.innerHTML = items.map(task => {
      const info = TEAMS[task.team] || {name:'Geral', color:'#888', bg:'#eee'};
      // Nome do responsável: vem do campo assigned_to (cache) ou do objeto assignee
      const assigneeName = task.assigned_to || (task.assignee && task.assignee.name) || task.assignedTo || 'Não atribuído';
      
      // Badge de prioridade
      const prioMap = { high: ['#dc3545','#fdecea','Alta'], medium: ['#fd7e14','#fff3e0','Média'], low: ['#198754','#e8f5e9','Baixa'] };
      const prio = prioMap[task.priority] || prioMap['medium'];
      const prioBadge = `<span style="font-size:.65rem;background:${prio[1]};color:${prio[0]};padding:2px 6px;border-radius:4px;font-weight:600;">${prio[2]}</span>`;

      let acts = '';
      if (editable && can('moveTask')) {
        if (status !== 'todo')  acts += `<button class="tmv" onclick="mvTask(${task.id},'${status==='done'?'doing':'todo'}')">← Voltar</button>`;
        if (status !== 'done')  acts += `<button class="tmv" onclick="mvTask(${task.id},'${status==='todo'?'doing':'done'}')">Avançar →</button>`;
        if (can('deleteTask'))   acts += `<button class="tmv tdel" onclick="delTask(${task.id})">Excluir</button>`;
      }
      return `<div class="task-card">
        <div style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;margin-bottom:.4rem;">
          <div class="task-badge" style="background:${info.bg};color:${info.color}">${info.name}</div>
          ${prioBadge}
        </div>
        <h4>${task.title}</h4>
        <p>${task.desc || ''}</p>
        <div style="font-size:.7rem;color:var(--green-dark);margin-top:6px;font-weight:600;background:var(--green-light);display:inline-block;padding:2px 6px;border-radius:4px;">
          👤 ${assigneeName}
        </div>
        ${task.due_date ? `<div style="font-size:.68rem;color:#666;margin-top:4px;">📅 ${formatDate(task.due_date)}</div>` : ''}
        ${acts ? `<div class="task-actions">${acts}</div>` : ''}
      </div>`;
    }).join('');
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-BR');
}

function setFilter(k) { taskFilter = k; renderTasks(); }

async function mvTask(id, status) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  try {
    const updated = await apiMoveTask(id, status);
    t.status = updated.status || status;
    renderTasks();
    renderMyCal();
  } catch (e) {
    toast('Erro ao mover tarefa: ' + e.message);
  }
}

async function delTask(id) {
  if (!confirm('Remover esta demanda permanentemente?')) return;
  try {
    await apiDeleteTask(id);
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
    renderMyCal();
    toast('Demanda removida.');
  } catch (e) {
    toast('Erro ao remover: ' + e.message);
  }
}
