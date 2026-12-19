// ============================================================
//  "BANCO DE DADOS": um arquivo JSON em server/data/users.json
//  Bom para começar e para protótipos. Cada operação lê e reescreve o
//  arquivo inteiro, então não serve para muitos usuários.
//
//  ← TROQUE por MySQL, PostgreSQL, SQLite ou MongoDB quando o projeto crescer:
//    basta manter estas 3 funções (findByEmail, findById, create)
//    e o resto do código continua igual.
// ============================================================
const fs = require('fs');     // ler e escrever arquivos
const path = require('path'); // montar caminhos de pasta

// Caminho do arquivo: server/data/users.json
const ARQUIVO = path.join(__dirname, 'data', 'users.json');

// Lê a lista de usuários. Se o arquivo ainda não existe, devolve lista vazia.
function ler() {
  try { return JSON.parse(fs.readFileSync(ARQUIVO, 'utf8')); }
  catch { return []; }
}

// Salva a lista inteira no arquivo (cria a pasta "data" se precisar).
function gravar(lista) {
  fs.mkdirSync(path.dirname(ARQUIVO), { recursive: true });
  fs.writeFileSync(ARQUIVO, JSON.stringify(lista, null, 2)); // null, 2 = arquivo indentado e legível
}

module.exports = {
  // Procura um usuário pelo e-mail (devolve undefined se não achar)
  findByEmail: (email) => ler().find((u) => u.email === email),

  // Procura um usuário pelo id (usado para saber quem está logado)
  findById: (id) => ler().find((u) => u.id === id),

  // Cria um usuário novo e o salva. "dados" traz nome, email e senhaHash.
  create(dados) {
    const lista = ler();
    const novo = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), // id único
      ...dados,                          // copia nome, email e senhaHash
      criadoEm: new Date().toISOString() // data de criação
    };
    lista.push(novo);
    gravar(lista);
    return novo;
  }
};
