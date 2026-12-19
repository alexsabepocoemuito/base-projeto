// ============================================================
//  CONFIGURAÇÕES DO SERVIDOR
//  Junta num lugar só tudo que muda de um computador para outro
//  (porta, chave secreta, modo produção). Os valores vêm do arquivo .env.(que no caso do GitHub não é enviado, 
//                                                                          para não vazar a chave secreta, e em projeto novo 
//                                                                          e preciso colocalo ).

// ============================================================

// O dotenv lê o arquivo .env e coloca cada linha dentro de process.env
require('dotenv').config();

// true quando o site está publicado de verdade (NODE_ENV=production no .env)
const PROD = process.env.NODE_ENV === 'production';

// JWT_SECRET é a "assinatura" dos logins: sem ela, qualquer pessoa poderia forjar um login.
let JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  if (PROD) {
    // Em produção, rodar sem chave é perigoso: é melhor nem ligar o servidor.
    console.error('Defina JWT_SECRET no .env antes de rodar em produção.');
    process.exit(1); // encerra o programa (1 = terminou com erro)
  }
  // Em desenvolvimento, gera uma chave aleatória só para você conseguir testar.
  JWT_SECRET = require('crypto').randomBytes(32).toString('hex');
  console.warn('[aviso] JWT_SECRET ausente: usando chave temporária (os logins caem ao reiniciar).');
}

// O que este arquivo oferece aos outros (eles usam: const { PORT } = require('./config'))
module.exports = {
  PROD,
  PORT: process.env.PORT || 3000, // se não houver PORT no .env, usa 3000
  JWT_SECRET,
  COOKIE: {
    nome: 'sessao', // ← TROQUE se quiser outro nome de cookie
    opcoes: {
      httpOnly: true,   // o JavaScript da página não consegue ler o cookie (protege contra roubo por script)
      sameSite: 'lax',  // o navegador não manda o cookie em pedidos vindos de outros sites
      secure: PROD      // em produção, o cookie só trafega por HTTPS
    }
  }
};
