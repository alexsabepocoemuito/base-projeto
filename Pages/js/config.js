// ============================================================
//  CONFIGURAÇÃO DA EMPRESA — é o ÚNICO arquivo que você precisa
//  editar para trocar nome, logo e contatos em todas as páginas.
// ============================================================
// window.SITE fica visível para todos os outros scripts da página (layout.js, auth.js...)
window.SITE = {
  nome: 'Nome da Empresa',          // ← TROQUE: nome da empresa
  slogan: 'Seu slogan aqui',        // ← TROQUE: frase curta (aparece no rodapé)
  logo: 'img/logo.svg',             // ← TROQUE: caminho da imagem do logo (.svg, .png ou .jpg dentro de public/img)
  email: 'contato@empresa.com',     // ← TROQUE: e-mail de contato
  telefone: '(00) 00000-0000',      // ← TROQUE: telefone (deixe '' para esconder)

  // Menu do cabeçalho ← ADICIONE ou REMOVA páginas
  links: [
    { texto: 'Início', href: 'index.html' }
  ],

  // Redes sociais no rodapé ← TROQUE os endereços (remova as que não usa)
  redes: [
    { nome: 'Instagram', href: 'https://instagram.com/' },
    { nome: 'GitHub', href: 'https://github.com/' }
  ]
};
