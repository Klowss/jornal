// ═══════════════════════════════════════
//  NOTIFICATIONS — integrado com API
// ═══════════════════════════════════════
function renderNotifs() {
  updateNotifDot();
  const elP = document.getElementById('notif-list-pessoal');
  const elG = document.getElementById('notif-list-geral');

  // Pessoais: dirigidas ao user atual (user_id = CU.id)
  const myNotifs    = notifs.filter(n => n.user_id == CU.id);
  // Gerais: sem user_id específico (para equipe ou todos)
  const geralNotifs = notifs.filter(n => !n.user_id);

  const buildHTML = (lista) => {
    if (!lista.length) return '<div class="empty py-3"><p>Nenhuma notificação</p></div>';
    return lista.map(n => {
      const t = TEAMS[n.team] || { color: 'var(--green)', bg: 'var(--green-light)' };
      const time = n.created_at ? new Date(n.created_at).toLocaleDateString('pt-BR', {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}) : 'Agora';
      return `<div class="notif-item ${n.read ? '' : 'unread'}" onclick="readNotif(${n.id})">
        <div class="notif-icon" style="background:${t.bg};color:${t.color}">📣</div>
        <div>
          <div class="notif-title">${n.title}</div>
          <div class="notif-text">${n.text}</div>
          <div class="notif-time">${time}</div>
        </div>
      </div>`;
    }).join('');
  };

  if (elP) elP.innerHTML = buildHTML(myNotifs);
  if (elG) elG.innerHTML = buildHTML(geralNotifs);
}

async function readNotif(id) {
  const n = notifs.find(n => n.id === id);
  if (n && !n.read) {
    try {
      await apiMarkRead(id);
      n.read = true;
      renderNotifs();
    } catch(_) {
      n.read = true;
      renderNotifs();
    }
  }
}

async function markAllRead() {
  try {
    await apiMarkAllRead();
    notifs.forEach(n => n.read = true);
    renderNotifs();
    toast('Todas as notificações marcadas como lidas.');
  } catch(e) {
    toast('Erro: ' + e.message);
  }
}

function updateNotifDot() {
  const dot = document.getElementById('notif-dot');
  if (!dot) return;
  const unread = notifs.filter(n => !n.read && (!n.user_id || n.user_id == CU?.id)).length;
  dot.style.display = unread ? 'block' : 'none';
}
