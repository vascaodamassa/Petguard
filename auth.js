/* ═══════════════════════════════════════════════
   PETGUARD — auth.js  (compartilhado em todas as páginas)
   Gerencia usuários e sessão via localStorage
═══════════════════════════════════════════════ */

var PG = {
  getUsuarios:   function(){ try{ return JSON.parse(localStorage.getItem('pg_usuarios')||'{}'); }catch(e){ return {}; } },
  salvarUsuarios:function(u){ try{ localStorage.setItem('pg_usuarios',JSON.stringify(u)); }catch(e){} },
  getAtual:      function(){ try{ return JSON.parse(localStorage.getItem('pg_atual')||'null'); }catch(e){ return null; } },
  setAtual:      function(u){ try{ localStorage.setItem('pg_atual',JSON.stringify(u)); }catch(e){} },
  logout:        function(){ try{ localStorage.removeItem('pg_atual'); }catch(e){} },

  /* Salva uma denúncia na lista do usuário logado */
  salvarDenuncia: function(denuncia){
    var atual = this.getAtual(); if(!atual) return false;
    var users = this.getUsuarios();
    if(!users[atual.email]) return false;
    if(!users[atual.email].denuncias) users[atual.email].denuncias = [];
    denuncia.id       = 'PG-' + Date.now().toString(36).toUpperCase();
    denuncia.data     = new Date().toLocaleString('pt-BR');
    denuncia.status   = 'Enviada';
    users[atual.email].denuncias.unshift(denuncia);
    this.salvarUsuarios(users);
    return denuncia.id;
  },

  /* Retorna as denúncias do usuário atual */
  getDenuncias: function(){
    var atual = this.getAtual(); if(!atual) return [];
    var users = this.getUsuarios();
    return (users[atual.email] && users[atual.email].denuncias) || [];
  },

  /* Atualiza dados do usuário atual */
  atualizarUsuario: function(campos){
    var atual = this.getAtual(); if(!atual) return false;
    var users = this.getUsuarios();
    if(!users[atual.email]) return false;
    Object.assign(users[atual.email], campos);
    this.salvarUsuarios(users);
    if(campos.nome) { atual.nome = campos.nome; this.setAtual(atual); }
    return true;
  },

  /* Verifica senha e troca */
  trocarSenha: function(senhaAtual, novaSenha){
    var atual = this.getAtual(); if(!atual) return 'Não autenticado.';
    var users = this.getUsuarios();
    var u = users[atual.email]; if(!u) return 'Usuário não encontrado.';
    if(u.senha !== btoa(senhaAtual)) return 'Senha atual incorreta.';
    if(novaSenha.length < 6) return 'Nova senha deve ter ao menos 6 caracteres.';
    u.senha = btoa(novaSenha);
    this.salvarUsuarios(users);
    return null; /* null = sem erro */
  }
};
