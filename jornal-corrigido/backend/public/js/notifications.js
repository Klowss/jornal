// Notifications

function renderNotifs() {
  updateNotifDot();

  const elP = document.getElementById('notif-list-pessoal');
  const elG = document.getElementById('notif-list-geral');

  const myNotifs = notifs.filter(isPersonalNotif);
  const geralNotifs = notifs.filter(isGeneralNotif);

  elP.innerHTML = buildNotifHTML(myNotifs);
  elG.innerHTML = buildNotifHTML(geralNotifs);
}

function buildNotifHTML(lista) {
  if (!lista.length) return '<div class="empty py-3"><p>Nenhuma notificacao</p></div>';

  return lista.map(n => {
    const t = TEAMS[n.team] || { color: 'var(--green)', bg: 'var(--green-light)' };

    return `<div class="notif-item ${n.read ? '' : 'unread'}" onclick="readNotif(${n.id})" title="Clique para marcar ou desmarcar">
      <div class="notif-icon" style="background:${t.bg};color:${t.color}">!</div>
      <div>
        <div class="notif-title">${n.title}</div>
        <div class="notif-text">${n.text}</div>
        <div class="notif-time">${notifTime(n)}</div>
      </div>
    </div>`;
  }).join('');
}

function isPersonalNotif(n) {
  return Number(n.user_id) === Number(CU.id) || n.user === CU.name;
}

function isGeneralNotif(n) {
  return !n.user_id && !n.user;
}

function notifTime(n) {
  if (n.time) return n.time;
  if (!n.created_at) return '';
  return new Date(n.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

async function readNotif(id) {
  const n = notifs.find(n => n.id === id);
  if (!n) return;

  const nextRead = !n.read;

  try {
    const updated = await apiSetNotifRead(id, nextRead);
    n.read = updated?.read ?? nextRead;
    renderNotifs();
  } catch (e) {
    toast('Erro ao atualizar notificacao: ' + (e.message || 'servidor indisponivel'));
  }
}

async function markAllRead() {
  try {
    await apiMarkAllRead();
    notifs.forEach(n => n.read = true);
    renderNotifs();
    toast('Todas lidas.');
  } catch (e) {
    toast('Erro ao marcar notificacoes: ' + (e.message || 'servidor indisponivel'));
  }
}

async function markAllUnread() {
  try {
    await apiMarkAllUnread();
    notifs.forEach(n => {
      if (n.read) n.read = false;
    });
    renderNotifs();
    toast('Notificacoes lidas desmarcadas.');
  } catch (e) {
    toast('Erro ao desmarcar notificacoes: ' + (e.message || 'servidor indisponivel'));
  }
}

function addNotif(title, text, team, user = null) {
  notifs.unshift({ id: Date.now(), title, text, time: 'Agora', team, read: false, user });
  updateNotifDot();

  if (user) {
    const u = users.find(x => x.name === user);
    if (u) {
      setTimeout(() => {
        toast(`Email de notificacao enviado para: ${u.email}`);
      }, 1500);
    }
  }
}

function updateNotifDot() {
  const dot = document.getElementById('notif-dot');
  const hasUnread = notifs.some(n => !n.read && (isPersonalNotif(n) || isGeneralNotif(n)));
  dot.style.display = hasUnread ? 'block' : 'none';
}
