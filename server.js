const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const db = require('./database');  // Importa o banco de dados

const app = express();
const port = 3000;

app.use(bodyParser.json());

// Rota para cadastrar um novo usuário
app.post('/register', (req, res) => {
  const { usuario, senha } = req.body;

  // Verifica se o usuário e senha foram fornecidos
  if (!usuario || !senha) {
    return res.status(400).send('Usuário e senha são obrigatórios');
  }

  // Criptografa a senha
  bcrypt.hash(senha, 10, (err, hashedPassword) => {
    if (err) {
      return res.status(500).send('Erro ao criptografar a senha');
    }

    // Insere o usuário no banco de dados
    const query = `INSERT INTO usuarios (usuario, senha) VALUES (?, ?)`;
    db.run(query, [usuario, hashedPassword], function (err) {
      if (err) {
        return res.status(500).send('Erro ao salvar o usuário');
      }

      res.status(201).send({ message: 'Usuário cadastrado com sucesso!' });
    });
  });
});

// Rota para login do usuário
app.post('/login', (req, res) => {
  const { usuario, senha } = req.body;

  if (!usuario || !senha) {
    return res.status(400).send('Usuário e senha são obrigatórios');
  }

  // Busca o usuário no banco de dados
  const query = `SELECT * FROM usuarios WHERE usuario = ?`;
  db.get(query, [usuario], (err, row) => {
    if (err) {
      return res.status(500).send('Erro ao consultar o banco de dados');
    }
    
    if (!row) {
      return res.status(404).send('Usuário não encontrado');
    }

    // Compara a senha fornecida com a senha criptografada no banco de dados
    bcrypt.compare(senha, row.senha, (err, result) => {
      if (err) {
        return res.status(500).send('Erro ao comparar as senhas');
      }

      if (!result) {
        return res.status(401).send('Senha incorreta');
      }

      res.status(200).send({ message: 'Login bem-sucedido!' });
    });
  });
});

// Inicia o servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
