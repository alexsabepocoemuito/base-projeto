// ============================================================
//  MIDDLEWARE DE LOGIN: o "porteiro" das rotas protegidas
//  Uma função que roda ANTES da rota e decide se o pedido pode passar.
//
//  Como usar, em qualquer rota que só usuário logado pode acessar:
//    app.get('/api/minha-rota', exigeLogin, (req, res) => { ... req.user ... });
// ============================================================
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET, COOKIE } = require('../config');

// req = pedido recebido | res = resposta que será enviada | next = "pode seguir"
function exigeLogin(req, res, next) {
  try {
    // Lê o cookie de login e confere a assinatura e a validade.
    // Se não existir, tiver sido adulterado ou estiver vencido, isto LANÇA um erro (vai para o catch).
    const { id } = jwt.verify(req.cookies[COOKIE.nome], JWT_SECRET);

    // O usuário do token ainda existe no banco?
    const u = db.findById(id);
    if (!u) throw new Error('usuário não existe');

    // Guarda no pedido quem é o usuário (sem a senha), para a rota usar depois
    req.user = { id: u.id, nome: u.nome, email: u.email };

    next(); // tudo certo: libera a passagem para a rota
  } catch {
    // 401 = não autorizado. A rota nem chega a rodar.
    res.status(401).json({ erro: 'Faça login para continuar.' });
  }
}

module.exports = { exigeLogin };
