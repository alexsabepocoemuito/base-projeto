// ============================================================
//  COMUNICAÇÃO COM O SERVIDOR + FORMULÁRIOS DE LOGIN E CADASTRO
// ============================================================

// api(): função usada no site todo para falar com o servidor.
//   api('/auth/me')                      -> GET  (só busca informação)
//   api('/auth/login', { email, senha }) -> POST (envia dados)
// Se o servidor responder com erro, ela lança um Error com a mensagem dele.
async function api(caminho, corpo) {
  const res = await fetch('/api' + caminho, {
    method: corpo ? 'POST' : 'GET',                   // com corpo = POST, sem corpo = GET
    headers: { 'Content-Type': 'application/json' },  // avisa que os dados vão em formato JSON
    credentials: 'same-origin',                       // envia o cookie de login junto
    body: corpo ? JSON.stringify(corpo) : undefined   // converte o objeto em texto JSON
  });
  // Lê a resposta; se não vier em JSON, usa um objeto vazio para não quebrar
  const dados = await res.json().catch(() => ({}));
  // res.ok é false quando o status não é de sucesso (400, 401, 409...)
  if (!res.ok) throw new Error(dados.erro || 'Algo deu errado. Tente de novo.');
  return dados;
}

// Assume todo <form data-auth="login"> e <form data-auth="cadastro">: não precisa de mais código por página.
document.querySelectorAll('form[data-auth]').forEach((form) => {
  const erro = form.querySelector('.erro'); // parágrafo onde aparecem as mensagens de erro

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // impede o navegador de recarregar a página ao enviar
    erro.textContent = '';

    // Transforma os campos do formulário num objeto: { email: '...', senha: '...' }
    // (a chave de cada campo é o atributo name do <input>)
    const dados = Object.fromEntries(new FormData(form));

    if (form.dataset.auth === 'cadastro') {
      if (dados.senha !== dados.confirmar) {
        erro.textContent = 'As senhas não coincidem.';
        return;
      }
      delete dados.confirmar; // o servidor não precisa deste campo
    }

    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true; // evita clicar duas vezes enquanto envia
    try {
      // data-auth="login" chama /api/auth/login; data-auth="cadastro" chama /api/auth/cadastro
      await api('/auth/' + form.dataset.auth, dados);
      location.href = 'painel.html'; // ← TROQUE: página para onde ir depois do login
    } catch (err) {
      erro.textContent = err.message; // mostra o erro que veio do servidor
      botao.disabled = false;
    }
  });
});
