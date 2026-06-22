// ═══════════════════════════════════════
//  API CLIENT — conecta ao Laravel backend
// ═══════════════════════════════════════
const API_BASE = document.querySelector('meta[name="api-base"]')?.content
  || (window.location.port === '8000'
    ? `${window.location.origin}/api`
    : 'http://localhost:8000/api');

function getToken() {
  return sessionStorage.getItem('jn_token');
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) },
  });

  if (res.status === 401) {
    sessionStorage.removeItem('jn_token');
    logout();
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `Erro ${res.status}`);
  }
  return data;
}

// ── Auth ──────────────────────────────────────────────
async function apiLogin(email, pass) {
  return apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password: pass }),
  });
}

async function apiLogout() {
  return apiFetch('/auth/logout', { method: 'POST' });
}

async function apiMe() {
  return apiFetch('/auth/me');
}

// ── Users ─────────────────────────────────────────────
async function apiGetUsers()      { return apiFetch('/users'); }
async function apiCreateUser(data) {
  return apiFetch('/users', { method: 'POST', body: JSON.stringify(data) });
}
async function apiUpdateUser(id, data) {
  return apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}
async function apiDeleteUser(id) {
  return apiFetch(`/users/${id}`, { method: 'DELETE' });
}

// ── Events ────────────────────────────────────────────
async function apiGetEvents()   { return apiFetch('/events'); }
async function apiCreateEvent(data) {
  return apiFetch('/events', { method: 'POST', body: JSON.stringify(data) });
}
async function apiDeleteEvent(id) {
  return apiFetch(`/events/${id}`, { method: 'DELETE' });
}

// ── Tasks ─────────────────────────────────────────────
function normalizeTask(task) {
  if (!task) return task;
  return {
    ...task,
    assignedTo: task.assignedTo ?? task.assigned_to ?? task.assignee?.name ?? '',
    assignedToId: task.assignedToId ?? task.assigned_to_id ?? task.assignee?.id ?? null,
    createdBy: task.createdBy ?? task.created_by ?? null,
    dueDate: task.dueDate ?? task.due_date ?? null,
  };
}

async function apiGetTasks() {
  const tasks = await apiFetch('/tasks');
  return Array.isArray(tasks) ? tasks.map(normalizeTask) : [];
}
async function apiCreateTask(data) {
  const payload = {
    title: data.title,
    desc: data.desc,
    team: data.team,
    priority: data.priority || 'medium',
    due_date: data.due_date || data.dueDate || null,
    assigned_to_id: Number(data.assigned_to_id || data.assignedToId || data.assignedTo),
  };
  const task = await apiFetch('/tasks', { method: 'POST', body: JSON.stringify(payload) });
  return normalizeTask(task);
}
async function apiMoveTask(id, status) {
  return normalizeTask(await apiFetch(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }));
}
async function apiDeleteTask(id) {
  return apiFetch(`/tasks/${id}`, { method: 'DELETE' });
}

// ── Notifications ────────────────────────────────────
async function apiGetNotifs()   { return apiFetch('/notifications'); }
async function apiSetNotifRead(id, read) {
  return apiFetch(`/notifications/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ read }),
  });
}
async function apiMarkRead(id) {
  return apiSetNotifRead(id, true);
}
async function apiMarkAllRead() {
  return apiFetch('/notifications/read-all', { method: 'PATCH' });
}
async function apiMarkAllUnread() {
  return apiFetch('/notifications/unread-all', { method: 'PATCH' });
}
