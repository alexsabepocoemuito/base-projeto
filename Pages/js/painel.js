// ============================================================
//  CÓDIGO SÓ DA PÁGINA painel.html
//  Dica: crie um arquivo .js por página, nesta pasta, no mesmo estilo.
// ============================================================

// Espera o layout.js avisar que descobriu quem está logado.
// Sem esperar, window.USUARIO ainda estaria vazio.
document.addEventListener('site:pronto', () => {
  document.getElementById('nome-usuario').textContent = window.USUARIO.nome;
});
