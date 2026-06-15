// ═══════════════════════════════════════
//  API CLIENT — conecta ao Laravel backend
//  Altere API_BASE se o backend rodar em
//  outra porta ou domínio.
// ═══════════════════════════════════════
const API_BASE = 'http://localhost:8000/api';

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

  // Token expirado ou inválido → redireciona para login
  if (res.status === 401) {
    sessionStorage.removeItem('jn_token');
    sessionStorage.removeItem('jn_user');
    window.location.href = 'login.html';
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
async function apiGetUsers()          { return apiFetch('/users'); }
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
async function apiGetEvents()         { return apiFetch('/events'); }
async function apiCreateEvent(data) {
  return apiFetch('/events', { method: 'POST', body: JSON.stringify(data) });
}
async function apiUpdateEvent(id, data) {
  return apiFetch(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}
async function apiDeleteEvent(id) {
  return apiFetch(`/events/${id}`, { method: 'DELETE' });
}

// ── Tasks ─────────────────────────────────────────────
async function apiGetTasks()          { return apiFetch('/tasks'); }
async function apiCreateTask(data) {
  return apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) });
}
async function apiMoveTask(id, status) {
  return apiFetch(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
}
async function apiUpdateTask(id, data) {
  return apiFetch(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}
async function apiDeleteTask(id) {
  return apiFetch(`/tasks/${id}`, { method: 'DELETE' });
}

// ── Notifications ─────────────────────────────────────
async function apiGetNotifs()         { return apiFetch('/notifications'); }
async function apiMarkRead(id) {
  return apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
}
async function apiMarkAllRead() {
  return apiFetch('/notifications/read-all', { method: 'PATCH' });
}
