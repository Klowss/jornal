// ═══════════════════════════════════════
//  AUTH — integrado com API Laravel
// ═══════════════════════════════════════
async function doAuth() {
  const email = document.getElementById('a-email').value.trim();
  const pass  = document.getElementById('a-pass').value;

  if (!email.endsWith('@aluno.ifnmg.edu.br')) {
    return toast('Acesso negado: Utilize seu email institucional @aluno.ifnmg.edu.br');
  }

  const btn = document.getElementById('auth-btn');
  btn.disabled = true;
  btn.textContent = 'Entrando...';

  try {
    const res = await apiLogin(email, pass);
    if (!res || !res.token) return toast('Email ou senha incorretos.');

    sessionStorage.setItem('jn_token', res.token);
    startSession(res.user);
  } catch (e) {
    toast(e.message || 'Erro ao conectar com o servidor.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
}

function togglePasswordVisibility() {
  const input = document.getElementById('a-pass');
  const button = document.getElementById('toggle-password-btn');
  const icon = document.getElementById('toggle-password-icon');
  const isHidden = input.type === 'password';

  input.type = isHidden ? 'text' : 'password';
  button.setAttribute('aria-label', isHidden ? 'Ocultar senha' : 'Mostrar senha');
  button.setAttribute('title', isHidden ? 'Ocultar senha' : 'Mostrar senha');
  icon.innerHTML = isHidden
    ? '<path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c6.5 0 10 8 10 8a18.3 18.3 0 0 1-3 4.1"/><path d="M6.1 6.1C3.5 8 2 12 2 12s3.5 8 10 8a10.8 10.8 0 0 0 5.9-1.9"/>'
    : '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';

  input.focus();
}

function startSession(u) {
  CU = u;
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').classList.add('active');
  initApp();
}

async function logout() {
  try { await apiLogout(); } catch (_) {}
  sessionStorage.removeItem('jn_token');
  CU = null;
  users = []; events = []; tasks = []; notifs = [];
  document.getElementById('app').classList.remove('active');
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('a-email').value = '';
  document.getElementById('a-pass').value = '';
}

// Restaurar sessão ao recarregar
async function tryRestoreSession() {
  if (!getToken()) return;
  try {
    const u = await apiMe();
    if (u) startSession(u);
  } catch (_) {
    sessionStorage.removeItem('jn_token');
  }
}
