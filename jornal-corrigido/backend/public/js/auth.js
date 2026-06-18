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
