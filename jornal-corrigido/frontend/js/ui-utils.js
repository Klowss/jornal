// UI helpers

let SEARCH_RESULTS = [];

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.innerText = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sb-overlay').classList.add('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sb-overlay').classList.remove('open');
}

function doSearch(val) {
  const panel = document.getElementById('global-search-results');
  if (!panel) return;

  const raw = (val || '').trim();
  const query = normalizeSearch(raw);

  if (!CU || query.length < 2) {
    closeSearchResults();
    return;
  }

  SEARCH_RESULTS = buildGlobalSearchResults(query).slice(0, 24);

  if (!SEARCH_RESULTS.length) {
    panel.innerHTML = '<div class="search-empty">Nenhum resultado encontrado.</div>';
    panel.classList.add('open');
    return;
  }

  panel.innerHTML = `
    <div class="search-summary">${SEARCH_RESULTS.length} resultado(s)</div>
    ${SEARCH_RESULTS.map((item, index) => `
      <button class="search-item" type="button" onclick="openSearchResult(${index})">
        <div class="search-item-title"><span class="search-type">${escapeHTML(item.type)}</span>${escapeHTML(item.title)}</div>
        <div class="search-item-meta">${escapeHTML(item.meta)}</div>
      </button>
    `).join('')}
  `;
  panel.classList.add('open');
}

function buildGlobalSearchResults(query) {
  const results = [];

  tasks.forEach(task => {
    const team = TEAMS[task.team]?.name || task.team || 'Geral';
    const status = task.status === 'todo' ? 'A Fazer' : (task.status === 'doing' ? 'Em Andamento' : 'Concluido');
    const haystack = [task.title, task.desc, task.assignedTo, team, status].join(' ');
    if (matchesSearch(haystack, query)) {
      results.push({
        type: 'Demanda',
        title: task.title || 'Demanda sem titulo',
        meta: `${team} - ${status}${task.assignedTo ? ' - ' + task.assignedTo : ''}`,
        view: 'tasks',
      });
    }
  });

  events.forEach(event => {
    const teamNames = (event.teams || []).map(t => TEAMS[t]?.name || t).join(', ');
    const haystack = [event.title, event.desc, event.date, teamNames].join(' ');
    if (matchesSearch(haystack, query)) {
      results.push({
        type: 'Evento',
        title: event.title || 'Evento sem titulo',
        meta: `${formatSearchDate(event.date)}${teamNames ? ' - ' + teamNames : ''}`,
        view: 'calendar',
        id: event.id,
      });
    }
  });

  users.filter(u => u.status !== 'suspended').forEach(user => {
    const team = TEAMS[user.team]?.name || user.team || '';
    const role = HIER_META[user.hier]?.label || user.hier || '';
    const haystack = [user.name, user.email, team, role].join(' ');
    if (matchesSearch(haystack, query)) {
      results.push({
        type: 'Usuario',
        title: user.name || 'Usuario sem nome',
        meta: `${user.email || ''}${team ? ' - ' + team : ''}${role ? ' - ' + role : ''}`,
        view: 'team',
      });
    }
  });

  notifs.forEach(notif => {
    const team = TEAMS[notif.team]?.name || notif.team || 'Geral';
    const status = notif.read ? 'Lida' : 'Nao lida';
    const haystack = [notif.title, notif.text, team, status].join(' ');
    if (matchesSearch(haystack, query)) {
      results.push({
        type: 'Notificacao',
        title: notif.title || 'Notificacao',
        meta: `${status} - ${team} - ${notifTimeForSearch(notif)}`,
        view: 'notifications',
      });
    }
  });

  return results;
}

function openSearchResult(index) {
  const item = SEARCH_RESULTS[index];
  if (!item) return;

  closeSearchResults();
  const input = document.querySelector('.top-search input');
  if (input) input.value = '';

  switchView(item.view);

  if (item.view === 'calendar' && item.id) {
    setTimeout(() => showEvDetail(item.id), 0);
  }
}

function handleSearchKey(event) {
  if (event.key === 'Escape') {
    closeSearchResults();
    event.currentTarget.blur();
  }

  if (event.key === 'Enter' && SEARCH_RESULTS.length) {
    openSearchResult(0);
  }
}

function closeSearchResults() {
  const panel = document.getElementById('global-search-results');
  if (panel) {
    panel.classList.remove('open');
    panel.innerHTML = '';
  }
  SEARCH_RESULTS = [];
}

function matchesSearch(value, query) {
  return normalizeSearch(value).includes(query);
}

function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeHTML(value) {
  return String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }[char]));
}

function formatSearchDate(value) {
  if (!value) return 'Sem data';
  const date = new Date(String(value).slice(0, 10) + 'T12:00:00');
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR');
}

function notifTimeForSearch(notif) {
  if (notif.time) return notif.time;
  if (!notif.created_at) return '';
  return new Date(notif.created_at).toLocaleDateString('pt-BR');
}

document.addEventListener('click', event => {
  const box = document.querySelector('.top-search');
  if (box && !box.contains(event.target)) closeSearchResults();
});
