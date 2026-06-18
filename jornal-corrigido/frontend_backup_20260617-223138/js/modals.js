// ═══════════════════════════════════════
//  MODALS
// ═══════════════════════════════════════
function openModal(id) {
  const el = document.getElementById(id);
  if(!el) return;
  
  if(id === 'm-event' && !can('createEvent')) return toast('Você não tem permissão para criar eventos.');
  if(id === 'm-task'  && !can('createTask'))  return toast('Você não tem permissão para criar demandas.');

  const bsModal = bootstrap.Modal.getOrCreateInstance(el);
  bsModal.show();
  if(id==='m-event') buildEvChecks();
  
  if(id==='m-task') {
      const tkTeam = document.getElementById('tk-team');
      
      if (CU.hier === 'lider') {
          tkTeam.value = CU.team;
          tkTeam.disabled = true; 
      } else {
          tkTeam.disabled = false;
      }
      
      document.getElementById('tk-user').value = ''; 
      updateUserDropdown();
  }
}

function closeModal(id){ 
  const el = document.getElementById(id);
  if(!el) return;
  const bsModal = bootstrap.Modal.getInstance(el);
  if(bsModal) bsModal.hide();
}

function buildEvChecks() {
  document.getElementById('ev-checks').innerHTML=Object.entries(TEAMS).map(([k,v])=>`
    <label class="tc-lbl"><input type="checkbox" value="${k}"><span class="tc-dot" style="background:${v.color}"></span>${v.name}</label>`).join('');
}

function updateUserDropdown() {
    const team = document.getElementById('tk-team').value;
    const sel = document.getElementById('tk-user');
    
    let eligibleUsers = [];
    
    if (CU.hier === 'superadmin' || CU.hier === 'professor') {
        // Admin vê todos os membros ativos, filtrando pela equipe selecionada se houver
        eligibleUsers = team
          ? users.filter(u => u.status === 'active' && u.team === team && (u.hier === 'membro' || u.hier === 'lider'))
          : users.filter(u => u.status === 'active' && (u.hier === 'membro' || u.hier === 'lider'));
    } else if (CU.hier === 'lider') {
        eligibleUsers = users.filter(u => u.status === 'active' && u.team === CU.team && (u.hier === 'membro' || u.hier === 'lider'));
    } else {
        eligibleUsers = users.filter(u => u.status === 'active' && u.team === team && (u.hier === 'membro' || u.hier === 'lider'));
    }
    
    if(eligibleUsers.length === 0) {
        sel.innerHTML = '<option value="">Nenhum membro disponível nesta equipe</option>';
    } else {
        sel.innerHTML = '<option value="" disabled selected>Selecione o responsável...</option>' + 
                        eligibleUsers.map(u => {
                            const extraInfo = (CU.hier === 'superadmin' || CU.hier === 'professor') ? ` (${TEAMS[u.team]?.name || u.team})` : '';
                            // value agora é o ID do usuário
                            return `<option value="${u.id}">${u.name}${extraInfo}</option>`;
                        }).join('');
    }
}

// Salva evento via API
async function saveEvent() {
  if(!can('createEvent')) return toast('Acesso Negado: Permissão insuficiente.');
  const title = document.getElementById('ev-title').value.trim();
  const date  = document.getElementById('ev-date').value;
  const desc  = document.getElementById('ev-desc').value.trim();
  const teams = [...document.querySelectorAll('#ev-checks input:checked')].map(i => i.value);
  if (!title || !date) return toast('Preencha título e data.');
  try {
    const ev = await apiCreateEvent({ title, date, desc, teams });
    events.push(ev);
    closeModal('m-event');
    ['ev-title','ev-date','ev-desc'].forEach(id=>document.getElementById(id).value='');
    document.querySelectorAll('#ev-checks input').forEach(i => i.checked = false);
    renderCal();
    renderMyCal();
    toast('Evento criado com sucesso!');
  } catch (e) { toast('Erro: ' + e.message); }
}

// Salva tarefa via API (usa assigned_to_id = ID do usuário)
async function saveTask() {
  if(!can('createTask')) return toast('Acesso Negado: Permissão insuficiente.');
  const title  = document.getElementById('tk-title').value.trim();
  const desc   = document.getElementById('tk-desc').value.trim();
  const team   = document.getElementById('tk-team').value || CU.team;
  const userId = document.getElementById('tk-user').value;
  const priority = document.getElementById('tk-priority')?.value || 'medium';
  const dueDate  = document.getElementById('tk-due')?.value || null;

  if (!title) return toast('Informe o título da demanda.');
  if (!team)  return toast('Selecione a equipe.');
  if (!userId) return toast('Selecione o responsável pela demanda.');

  try {
    const tk = await apiCreateTask({
      title,
      desc,
      team,
      assigned_to_id: parseInt(userId),
      priority,
      due_date: dueDate || undefined,
    });
    tasks.push(tk);
    closeModal('m-task');
    ['tk-title','tk-desc'].forEach(id=>document.getElementById(id).value='');
    renderTasks();
    renderMyCal();
    toast('Demanda criada com sucesso!');
  } catch (e) { toast('Erro: ' + e.message); }
}
