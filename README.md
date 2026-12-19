# Código base de projeto

Site com cabeçalho, rodapé, login, cadastro, página protegida e servidor Node (Express).

## Como usar

```bash
npm install
cp .env.example .env     # preencha JWT_SECRET (instrução dentro do arquivo)
npm run dev              # abre em http://localhost:3000
```

## Como personalizar para um novo projeto

Procure por `← TROQUE` em qualquer arquivo (no VS Code: Ctrl+Shift+F).

| O que trocar | Onde |
|---|---|
| Nome da empresa, slogan, e-mail, telefone, redes, menu | `public/js/config.js` |
| Imagem do logo e ícone da aba | substitua `public/img/logo.svg` (ou mude `logo` em `config.js`) |
| Cores e fonte | topo de `public/css/style.css` |
| Chave secreta e porta | `.env` |
| Banco de dados | `server/db.js` (mantenha as 3 funções) |
| Nova rota da API | `server/server.js` (veja o exemplo `/api/perfil`) |
| Nova página | copie `public/painel.html`; use `data-protegida` no `<body>` se for restrita |

## Estrutura

```
server/
  server.js            servidor, segurança e rotas
  config.js            lê o .env
  db.js                armazenamento de usuários
  routes/auth.js       cadastro, login, logout, me
  middleware/auth.js   exigeLogin (protege rotas)
public/
  *.html               páginas
  css/style.css        estilos
  js/config.js         dados da empresa
  js/layout.js         monta cabeçalho e rodapé
  js/auth.js           formulários de login e cadastro
  img/                 logo e imagens
```

## Antes de publicar

- Use HTTPS e `NODE_ENV=production`.
- Troque o `db.js` por um banco de verdade se o site tiver muitos usuários.
