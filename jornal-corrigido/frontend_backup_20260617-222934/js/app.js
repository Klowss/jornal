// ═══════════════════════════════════════
//  APP — Inicialização e carregamento de dados
// ═══════════════════════════════════════

/**
 * Atualiza o avatar e nome do usuário na sidebar.
 */
function updateSbUser() {
  if (!CU) return;
  const avEl   = document.getElementById('sb-av');
  const nameEl = document.getElementById('sb-name');
  const roleEl = document.getElementById('sb-role');

  if (avEl)   avEl.textContent  = CU.name ? CU.name.charAt(0).toUpperCase() : '?';
  if (nameEl) nameEl.textContent = CU.name || '';
  if (roleEl) {
    const meta = HIER_META[CU.hier] || { label: CU.hier };
    roleEl.textContent = meta.label;
    roleEl.className = 'sb-role hier-badge ' + (HIER_META[CU.hier]?.cls || 'hb-mb');
  }

  // Cor do avatar conforme equipe
  const teamInfo = TEAMS[CU.team];
  if (avEl && teamInfo) {
    avEl.style.background = teamInfo.color;
    avEl.style.color = '#fff';
  }
}

/**
 * Constrói a navegação lateral conforme permissões.
 */
function buildNav() {
  const nav = document.getElementById('sb-nav');
  if (!nav || !CU) return;

  const items = [
    { id: 'my-cal',        icon: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', label: 'Minha Agenda'    },
    { id: 'calendar',      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z', label: 'Agenda Geral' },
    { id: 'tasks',         icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0-1-1h4a2 2 0 0 0-1 1', label: 'Demandas' },
    { id: 'team',          icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', label: 'Equipe' },
    { id: 'notifications', icon: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0', label: 'Notificações' },
    ...(can('manageUsers') ? [{ id: 'admin', icon: 'M12 4.354a4 4 0 1 1 0 5.292M15 21H3v-1a6 6 0 0 1 12 0v1zm0 0h6v-1a6 6 0 0 0-9-5.197', label: 'Administração' }] : []),
  ];

  nav.innerHTML = items.map(item => `
    <button class="nav-item" id="nav-${item.id}" onclick="switchView('${item.id}')">
      <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path d="${item.icon}"/>
      </svg>
      ${item.label}
    </button>
  `).join('');
}

/**
 * Carrega todos os dados do backend em paralelo.
 */
async function loadData() {
  try {
    const [u, e, t, n] = await Promise.all([
      apiGetUsers(),
      apiGetEvents(),
      apiGetTasks(),
      apiGetNotifs(),
    ]);
    users  = u || [];
    events = e || [];
    tasks  = t || [];
    notifs = n || [];
  } catch (err) {
    console.error('Erro ao carregar dados:', err);
    toast('Erro ao carregar dados. Verifique a conexão com o servidor.');
  }
}

/**
 * Inicializa o aplicativo após login.
 * Chamado por auth.js → startSession().
 */
async function initApp() {
  updateSbUser();
  buildNav();

  // Exibe welcome com nome do usuário
  const wt = document.getElementById('welcome-title');
  if (wt) wt.textContent = `Olá, ${CU.name.split(' ')[0]}!`;

  // Carrega dados da API
  await loadData();

  // Renderiza a view inicial
  switchView('my-cal');

  // Recarrega notificações a cada 60 segundos
  setInterval(async () => {
    try {
      notifs = await apiGetNotifs() || notifs;
      updateNotifDot();
    } catch(_) {}
  }, 60000);
}
