// ============================================================
//  ROTAS DE CONTA
//    POST /api/auth/cadastro  -> cria a conta e já deixa logado
//    POST /api/auth/login     -> entra
//    POST /api/auth/logout    -> sai
//    GET  /api/auth/me        -> diz quem está logado (ou null)
// ============================================================
const express = require('express');
const bcrypt = require('bcryptjs');      // transforma senha em "hash" (embaralhado, sem volta)
const jwt = require('jsonwebtoken');     // cria e confere o "crachá" de login (token)
const db = require('../db');
const { JWT_SECRET, COOKIE } = require('../config');

const router = express.Router(); // mini servidor que agrupa estas rotas (o server.js o encaixa em /api/auth)

// Molde que confere se o texto parece um e-mail: algo@algo.algo (sem espaços)
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SETE_DIAS = 7 * 24 * 60 * 60 * 1000; // em milissegundos

// Hash de uma senha de mentira. É usado no login quando o e-mail não existe,
// para a resposta demorar o mesmo tempo e não revelar quais e-mails estão cadastrados.
const HASH_FALSO = bcrypt.hashSync('senha-falsa', 12);

// Devolve só o que pode sair do servidor. NUNCA inclui a senha (senhaHash).
const publico = (u) => ({ id: u.id, nome: u.nome, email: u.email });

// Cria o token de login (vale 7 dias) e o guarda num cookie no navegador
function iniciarSessao(res, user) {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE.nome, token, { ...COOKIE.opcoes, maxAge: SETE_DIAS });
}

// ---------- CADASTRO ----------
router.post('/cadastro', async (req, res) => {
  // Pega os dados enviados, garante que são texto, tira espaços e padroniza o e-mail em minúsculas
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  // Validações. 400 = dado inválido
  if (nome.length < 2) return res.status(400).json({ erro: 'Informe seu nome.' });
  if (!EMAIL.test(email)) return res.status(400).json({ erro: 'Informe um e-mail válido.' });
  if (senha.length < 8 || senha.length > 72) // o bcrypt ignora o que passa de 72 caracteres
    return res.status(400).json({ erro: 'A senha precisa ter de 8 a 72 caracteres.' });

  // 409 = conflito: já existe conta com esse e-mail
  if (db.findByEmail(email)) return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });

  // Salva o usuário. A senha NUNCA é guardada pura: só o hash (o 12 é o custo: quanto maior, mais lento de quebrar)
  const user = db.create({ nome, email, senhaHash: await bcrypt.hash(senha, 12) });

  iniciarSessao(res, user);                       // já deixa a pessoa logada
  res.status(201).json({ usuario: publico(user) }); // 201 = criado com sucesso
});

// ---------- LOGIN ----------
router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  const user = db.findByEmail(email);
  // Compara a senha digitada com o hash guardado (ou com o hash falso, se o e-mail não existe)
  const ok = await bcrypt.compare(senha, user ? user.senhaHash : HASH_FALSO);

  // Mesma mensagem para "e-mail errado" e "senha errada": não ajuda quem tenta adivinhar
  if (!user || !ok) return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });

  iniciarSessao(res, user);
  res.json({ usuario: publico(user) });
});

// ---------- LOGOUT ----------
router.post('/logout', (req, res) => {
  // Apaga o cookie. As opções precisam ser as mesmas da criação.
  res.clearCookie(COOKIE.nome, COOKIE.opcoes);
  res.json({ ok: true });
});

// ---------- QUEM ESTÁ LOGADO ----------
// Responde sempre 200: com o usuário, ou { usuario: null } para visitantes.
// (Se respondesse 401, o console do navegador mostraria erro em toda página pública.)
router.get('/me', (req, res) => {
  try {
    const { id } = jwt.verify(req.cookies[COOKIE.nome], JWT_SECRET);
    const u = db.findById(id);
    res.json({ usuario: u ? publico(u) : null });
  } catch {
    // sem cookie, cookie inválido ou vencido
    res.json({ usuario: null });
  }
});

module.exports = router; // entrega as rotas para o server.js
