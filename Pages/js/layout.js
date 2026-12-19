// ============================================================
//  LAYOUT: monta cabeçalho e rodapé em todas as páginas
//  Usa os dados de js/config.js e descobre se há alguém logado.
//  Também protege as páginas que têm <body data-protegida>.
// ============================================================
(function () { // função executada na hora: mantém as variáveis daqui isoladas dos outros scripts
  const S = window.SITE; // dados da empresa (vêm do config.js)

  // Ajudante que cria elementos HTML:
  //   el('a', { href: '...', texto: 'Clique' }, filho1, filho2)
  // A chave "texto" usa textContent (texto puro, nunca interpretado como HTML: mais seguro).
  function el(tag, attrs, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'texto') e.textContent = v;
      else e.setAttribute(k, v);
    }
    e.append(...filhos);
    return e;
  }

  // Monta o cabeçalho. "usuario" é quem está logado, ou null para visitante.
  function cabecalho(usuario) {
    // Logo + nome da empresa (alt vazio de propósito: o nome já está escrito ao lado)
    const marca = el('a', { class: 'marca', href: 'index.html' },
      el('img', { src: S.logo, alt: '' }),
      el('span', { texto: S.nome }));

    // Menu com os links definidos em config.js
    const menu = el('nav', { class: 'menu', 'aria-label': 'Principal' });
    S.links.forEach((l) => menu.append(el('a', { href: l.href, texto: l.texto })));

    if (usuario) {
      // Logado: "Painel" e "Sair"
      menu.append(el('a', { href: 'painel.html', texto: 'Painel' }));
      const sair = el('button', { type: 'button', class: 'botao botao-sec', texto: 'Sair' });
      sair.addEventListener('click', async () => {
        await api('/auth/logout', {}); // o {} faz a função api enviar um POST
        location.href = 'index.html';
      });
      menu.append(sair);
    } else {
      // Visitante: "Entrar" e "Criar conta"
      menu.append(el('a', { href: 'login.html', texto: 'Entrar' }));
      menu.append(el('a', { class: 'botao', href: 'cadastro.html', texto: 'Criar conta' }));
    }
    return el('div', { class: 'container' }, marca, menu);
  }

  // Monta o rodapé: nome e slogan, contatos, redes sociais e copyright
  function rodape() {
    const contatos = el('div', {});
    contatos.append(el('a', { href: 'mailto:' + S.email, texto: S.email })); // mailto: abre o programa de e-mail
    if (S.telefone) contatos.append(el('br'), document.createTextNode(S.telefone)); // só mostra se estiver preenchido

    const redes = el('div', { class: 'redes' });
    S.redes.forEach((r) => redes.append(
      // noopener/noreferrer: a página aberta em nova aba não ganha controle sobre a sua
      el('a', { href: r.href, target: '_blank', rel: 'noopener noreferrer', texto: r.nome })
    ));

    return el('div', { class: 'container rodape-grade' },
      el('div', {}, el('strong', { texto: S.nome }), el('br'), document.createTextNode(S.slogan)),
      contatos,
      redes,
      // O ano é calculado na hora: o copyright se atualiza sozinho
      el('small', { class: 'copy', texto: `© ${new Date().getFullYear()} ${S.nome}. Todos os direitos reservados.` }));
  }

  // Função principal: roda quando a página carrega
  async function montar() {
    // Título da aba: "Página | Nome da Empresa" (o nome da página vem de <body data-titulo="...">)
    const pagina = document.body.dataset.titulo;
    document.title = pagina ? `${pagina} | ${S.nome}` : S.nome;

    // Todo elemento com data-site="nome" (ou slogan, email...) recebe o valor do config.js
    document.querySelectorAll('[data-site]').forEach((e) => { e.textContent = S[e.dataset.site] || ''; });

    // Pergunta ao servidor quem está logado. Se o servidor estiver fora do ar, segue como visitante.
    let usuario = null;
    try { usuario = (await api('/auth/me')).usuario; } catch (_) { /* segue como visitante */ }
    window.USUARIO = usuario; // fica disponível para os scripts de cada página

    // Página protegida sem login: manda para o login (replace não deixa a página no botão "voltar").
    // ATENÇÃO: isto só ajusta a navegação. Quem protege os dados de verdade é o servidor (exigeLogin).
    if (document.body.hasAttribute('data-protegida') && !usuario) {
      location.replace('login.html');
      return;
    }

    // Coloca cabeçalho e rodapé nos espaços reservados de cada página
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if (h) h.replaceChildren(cabecalho(usuario));
    if (f) f.replaceChildren(rodape());

    // Avisa os outros scripts (como o painel.js) que já terminou e que window.USUARIO está pronto
    document.dispatchEvent(new Event('site:pronto'));
  }

  montar();
})();
