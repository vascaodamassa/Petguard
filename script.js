/* ═══════════════════════════════════════════════
   PETGUARD — script.js
   Theme · Topbar · Conta modal · Denúncia redirect
═══════════════════════════════════════════════ */

/* ── Theme toggle ─────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('themeToggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('pg_theme', next); } catch(e) {}
    });
  }

  /* Atualiza botão de login/conta na topbar */
  atualizarBotaoLogin();
});

/* ── Scroll topbar ───────────────────────────── */
window.addEventListener('scroll', function () {
  var tb = document.getElementById('topbar');
  if (tb) tb.style.top = window.scrollY > 60 ? '8px' : '16px';
});

/* ── Botão login/conta ───────────────────────── */
function atualizarBotaoLogin() {
  var btn  = document.getElementById('botaoLogin');
  var user = PG.getAtual();
  if (!btn) return;

  if (user) {
    btn.textContent = user.nome.split(' ')[0];
    btn.className   = 'nav-btn nav-btn--profile';
    btn.removeAttribute('href');
    btn.onclick = abrirConta;
  } else {
    btn.textContent = 'Entrar';
    btn.className   = 'nav-btn nav-btn--primary';
    btn.setAttribute('href', 'login.html');
    btn.onclick = null;
  }
}

/* ── Denúncia ────────────────────────────────── */
function irParaDenuncia() {
  if (PG.getAtual()) {
    window.location.href = 'denuncia.html';
  } else {
    localStorage.setItem('pg_redirect', 'denuncia.html');
    showToast('Faça login para denunciar.', 'info');
    setTimeout(function(){ window.location.href = 'login.html'; }, 1200);
  }
}

/* ── Modal de Conta ──────────────────────────── */
function abrirConta() {
  var user = PG.getAtual();
  if (!user) { window.location.href = 'login.html'; return; }

  document.getElementById('contaAvatar').textContent = user.nome.charAt(0).toUpperCase();
  document.getElementById('contaNome').textContent   = user.nome;
  document.getElementById('contaEmail').textContent  = user.email;
  document.getElementById('editNome').value  = user.nome;
  document.getElementById('editEmail').value = user.email;

  /* Limpar campos de senha */
  ['senhaAtual','senhaNova','senhaConfirm'].forEach(function(id){ document.getElementById(id).value = ''; });
  document.getElementById('erroSenha').textContent    = '';
  document.getElementById('erroEditDados').textContent = '';

  /* Carregar histórico de denúncias */
  carregarHistorico();

  /* Resetar para primeira aba */
  contaAba('dados');
  document.getElementById('contaOverlay').classList.add('open');
}

function fecharConta() {
  document.getElementById('contaOverlay').classList.remove('open');
}

function contaAba(aba) {
  var abas = ['dados','senha','historico'];
  var tabs  = document.querySelectorAll('#contaOverlay .tab-btn');
  abas.forEach(function(a, i){
    document.getElementById('conta' + capitalizar(a)).classList.toggle('active', a === aba);
    if (tabs[i]) tabs[i].classList.toggle('active', a === aba);
  });
}

function capitalizar(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

/* ── Salvar dados ────────────────────────────── */
function salvarDados() {
  var nome  = document.getElementById('editNome').value.trim();
  var erro  = document.getElementById('erroEditDados');
  if (!nome) { erro.textContent = 'O nome não pode ficar vazio.'; return; }
  PG.atualizarUsuario({ nome: nome });
  atualizarBotaoLogin();
  document.getElementById('contaNome').textContent = nome;
  document.getElementById('contaAvatar').textContent = nome.charAt(0).toUpperCase();
  erro.textContent = '';
  showToast('Dados atualizados! 🐾');
}

/* ── Trocar senha ────────────────────────────── */
function trocarSenha() {
  var atual   = document.getElementById('senhaAtual').value;
  var nova    = document.getElementById('senhaNova').value;
  var confirm = document.getElementById('senhaConfirm').value;
  var erro    = document.getElementById('erroSenha');

  if (!atual || !nova || !confirm) { erro.textContent = 'Preencha todos os campos.'; return; }
  if (nova !== confirm)            { erro.textContent = 'As senhas não coincidem.'; return; }

  var erroMsg = PG.trocarSenha(atual, nova);
  if (erroMsg) { erro.textContent = erroMsg; return; }

  erro.style.color = 'var(--azure)';
  erro.textContent = 'Senha atualizada com sucesso!';
  ['senhaAtual','senhaNova','senhaConfirm'].forEach(function(id){ document.getElementById(id).value = ''; });
  setTimeout(function(){ erro.textContent = ''; erro.style.color = 'var(--red)'; }, 3000);
}

/* ── Histórico de denúncias ──────────────────── */
function carregarHistorico() {
  var dens = PG.getDenuncias();
  var el   = document.getElementById('listaDenuncias');
  if (!el) return;

  if (dens.length === 0) {
    el.innerHTML = '<p class="empty-state">Nenhuma denúncia feita ainda.</p>';
    return;
  }

  el.innerHTML = dens.map(function(d){
    var statusColor = d.status === 'Enviada' ? 'var(--azure)' : 'var(--red)';
    return '<div style="border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
        '<strong style="font-size:.875rem;">' + (d.tipos ? d.tipos.join(', ') : 'Denúncia') + '</strong>' +
        '<span style="font-size:.72rem;color:'+statusColor+';font-family:Space Mono,monospace;">'+d.status+'</span>' +
      '</div>' +
      '<p style="font-size:.8rem;color:var(--text-muted);margin-bottom:6px;">' + (d.cidade||'') + (d.estado ? ', '+d.estado : '') + '</p>' +
      '<span style="font-size:.72rem;color:var(--text-dim);font-family:Space Mono,monospace;">' + d.id + ' · ' + d.data + '</span>' +
    '</div>';
  }).join('');
}

/* ── Logout ──────────────────────────────────── */
function sair() {
  PG.logout();
  fecharConta();
  atualizarBotaoLogin();
  showToast('Você saiu da conta.');
}

/* ── Toggle senha ────────────────────────────── */
function togglePwGen(id, btn) {
  var el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
  btn.textContent = el.type === 'password' ? '👁' : '🙈';
}

/* ── Toast ───────────────────────────────────── */
function showToast(msg, type) {
  type = type || 'success';
  var existing = document.querySelector('.pg-toast');
  if (existing) existing.remove();
  var toast = document.createElement('div');
  toast.className = 'pg-toast';
  toast.textContent = msg;
  var color = type === 'info' ? 'var(--azure)' : 'var(--red)';
  Object.assign(toast.style, {
    position:'fixed', bottom:'32px', left:'50%',
    transform:'translateX(-50%) translateY(80px)',
    background:'var(--surface)', border:'1px solid '+color,
    color:'var(--text)', padding:'14px 28px', borderRadius:'50px',
    fontFamily:"'DM Sans',sans-serif", fontSize:'.9rem', fontWeight:'600',
    zIndex:'9999', boxShadow:'0 8px 32px rgba(0,0,0,.3)',
    transition:'transform .35s cubic-bezier(.34,1.56,.64,1), opacity .35s',
    opacity:'0', pointerEvents:'none', whiteSpace:'nowrap',
  });
  document.body.appendChild(toast);
  requestAnimationFrame(function(){
    toast.style.transform='translateX(-50%) translateY(0)';
    toast.style.opacity='1';
  });
  setTimeout(function(){
    toast.style.transform='translateX(-50%) translateY(80px)';
    toast.style.opacity='0';
    setTimeout(function(){ toast.remove(); },400);
  },3200);
}
