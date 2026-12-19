// ============================================================
//  SERVIDOR: liga tudo e entrega o site
//  A ORDEM das linhas importa: cada pedido passa por elas de cima para baixo.
// ============================================================
const path = require('path');
const express = require('express');
const helmet = require('helmet');                // cabeçalhos de segurança
const cookieParser = require('cookie-parser');   // lê os cookies do pedido
const rateLimit = require('express-rate-limit'); // limita tentativas repetidas
const { PORT } = require('./config');
const { exigeLogin } = require('./middleware/auth');

const app = express(); // a aplicação do servidor
// app.set('trust proxy', 1); // ← DESCOMENTE se publicar atrás de proxy (Render, Heroku, Nginx...)
//                               Sem isso, o limitador enxerga o IP do serviço e não o de cada visitante.

// ----- Middlewares gerais (rodam em TODOS os pedidos) -----
app.use(helmet());                            // segurança (inclusive bloqueia JavaScript escrito dentro do HTML)
app.use(express.json({ limit: '10kb' }));     // transforma o corpo do pedido em objeto (req.body); recusa pedidos grandes
app.use(cookieParser());                      // preenche req.cookies

// ----- Proteção contra força bruta -----
// Cada IP pode tentar no máximo 30 logins/cadastros a cada 15 minutos.
const limite = rateLimit({
  windowMs: 15 * 60 * 1000, // janela de tempo (15 min em milissegundos)
  limit: 30,                // máximo de tentativas por IP na janela
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Tente de novo em alguns minutos.' }
});
app.use('/api/auth/login', limite);    // com endereço, o middleware vale só para esse caminho
app.use('/api/auth/cadastro', limite);

// ----- Rotas da API -----
app.use('/api/auth', require('./routes/auth')); // cadastro, login, logout, me

// ← ADICIONE as rotas do seu projeto aqui. Exemplo de rota protegida:
// (o exigeLogin roda antes; se não houver login, a função final nunca executa)
app.get('/api/perfil', exigeLogin, (req, res) => res.json({ usuario: req.user }));

// Qualquer endereço /api que nenhuma rota acima respondeu cai aqui (404 = não encontrado)
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));

// ----- Site -----
// Entrega os arquivos da pasta public/ (HTML, CSS, JS, imagens). ".." sobe da pasta server para a raiz.
app.use(express.static(path.join(__dirname, '..', 'public')));

// ----- Tratador de erros -----
// Com 4 parâmetros (err primeiro), o Express o reconhece como tratador de erros.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'Dados inválidos.' });
  console.error(err); // o detalhe fica só no terminal
  res.status(500).json({ erro: 'Erro interno do servidor.' }); // o usuário vê mensagem genérica
});

// Liga o servidor na porta escolhida
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
