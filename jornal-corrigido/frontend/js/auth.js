// ═══════════════════════════════════════
//  AUTH — integrado com API Laravel
//  Fluxo: login.html → index.html (app)
// ═══════════════════════════════════════

/**
 * Inicia sessão com os dados do usuário.
 * Chamado após login bem-sucedido (via login.html)
 * ou após restaurar token salvo.
 */
function startSession(u) {
  CU = u;
  document.getElementById('app').classList.add('active');
  initApp();
}

/**
 * Logout: limpa token e redireciona para login.html
 */
async function logout() {
  try { await apiLogout(); } catch (_) {}
  sessionStorage.removeItem('jn_token');
  sessionStorage.removeItem('jn_user');
  CU = null;
  users = []; events = []; tasks = []; notifs = [];
  window.location.href = 'login.html';
}

/**
 * Ao carregar o app (index.html), tenta restaurar sessão pelo token.
 * Se não houver token ou token inválido, redireciona para login.
 */
async function tryRestoreSession() {
  const token = sessionStorage.getItem('jn_token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Tenta usar o user armazenado para resposta imediata
  const cached = sessionStorage.getItem('jn_user');
  if (cached) {
    try {
      const u = JSON.parse(cached);
      startSession(u);
      // Valida token em segundo plano e atualiza dados
      apiMe().then(fresh => {
        if (fresh) {
          CU = fresh;
          sessionStorage.setItem('jn_user', JSON.stringify(fresh));
          updateSbUser();
        }
      }).catch(() => {});
      return;
    } catch (_) {}
  }

  // Sem cache — valida pelo servidor
  try {
    const u = await apiMe();
    if (u) {
      sessionStorage.setItem('jn_user', JSON.stringify(u));
      startSession(u);
    } else {
      throw new Error('Sessão inválida');
    }
  } catch (_) {
    sessionStorage.removeItem('jn_token');
    sessionStorage.removeItem('jn_user');
    window.location.href = 'login.html';
  }
}

// Inicializa tentando restaurar sessão ao carregar o app
window.addEventListener('DOMContentLoaded', () => {
  tryRestoreSession();
});
