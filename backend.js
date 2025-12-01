const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const banco = require('./banco')

const backend = express();
backend.use(bodyParser.urlencoded({extended: false}));
backend.use(bodyParser.json());

//Adicionar a configuração do CORS
backend.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", 'GET,PUT,POST,DELETE,PATCH');
    backend.use(cors());
    next();
  });

backend.post("/login", (req, res) => {
    banco.query("SELECT senha, nome FROM usuarios WHERE usuario=?;",
        [req.body.usuario, req.body.senha],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro do banco"});
            }
            if(results.length != 0){
                if(results[0].senha == req.body.senha){
                    res.status(200).json({nome: results[0].nome});
                }else{
                    console.log("Senha incorreta");
                    res.status(400).json({resposta: "Senha incorreta"});
                }
            }else{
                console.log("Usuário não encontrado");
                res.status(400).json({resposta: "Usuário não encontrado"});
            }
        }
    )
});

backend.get("/produtos/listar", (req, res) => {
    banco.query("SELECT * FROM produtos ORDER BY nome;",
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro do banco"});
            }
            if(results.length != 0){ //Se encontrou algo
                res.send(results);
            }else{
                res.status(204).json({resposta: "Sem produto"});
            }
        }
    )
});

backend.get("/produtos/buscar/:codigo", (req, res) => {
    banco.query("SELECT * FROM produtos WHERE codigo = ?;",
        [req.params.codigo],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro do banco"});
            }
            if(results.length != 0){ //Se encontrou algo
                res.send(results);
            }else{
                res.status(204).json({resposta: "Sem produto"});
            }
        }
    )
});

backend.post("/produtos/cadastrar", (req, res) => {
    banco.query("INSERT INTO produtos (nome, marca, tamanho, preco, cor, peso, aplicacao, unidade_medida, minimo, categoria_id) " +
        " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);",
        [req.body.nome, req.body.marca, req.body.tamanho, req.body.preco, req.body.cor, req.body.peso,
            req.body.aplicacao, req.body.unidade_medida, req.body.minimo, req.body.categoria_id],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro ao cadastrar"})
            }
            if(results.affectedRows != 0){
                res.status(200).json({resposta: "Cadastrado!"})
            }else{
                res.status(400).json({resposta: "Erro ao cadastrar!"})
            }
        }
    )
})

backend.delete("/produtos/apagar/:codigo", (req, res) => {
    banco.query("DELETE FROM produtos WHERE codigo = ?;",
        [req.params.codigo],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro ao apagar"})
            }
            if(results.affectedRows != 0){
                res.status(200).json({resposta: "Removido!"})
            }else{
                res.status(400).json({resposta: "Erro ao apagar!"})
            }
        }
    )
})

backend.put("/produtos/atualizar/:codigo", (req, res) => {    
    banco.query("UPDATE produtos SET nome=?, marca=?, tamanho=?, preco=?, cor=?, peso=?, aplicacao=?, unidade_medida=?, minimo=?, categoria_id=? WHERE codigo=?;",
        [req.body.nome, req.body.marca, req.body.tamanho, req.body.preco, req.body.cor, req.body.peso,
            req.body.aplicacao, req.body.unidade_medida, req.body.minimo, req.body.categoria_id, req.params.codigo],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro ao atualizar"})
            }
            if(results.affectedRows != 0){
                res.status(200).json({resposta: "Atualizado!"})
            }else{
                res.status(400).json({resposta: "Erro ao atualizar!"})
            }
        }
    )
});

backend.get("/categorias/listar", (req, res) => {
    banco.query("SELECT * FROM categoria ORDER BY nome;",
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro do banco"});
            }
            if(results.length != 0){ //Se encontrou algo
                res.send(results);
            }else{
                res.status(204).json({resposta: "Sem produto"});
            }
        }
    )
});

backend.get("/estoque/listar", (req, res) => {
    banco.query("SELECT estoque.*, produtos.nome FROM estoque, produtos WHERE produtos.codigo = estoque.produtos_codigo ORDER BY nome;",
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro do banco"});
            }
            if(results.length != 0){ //Se encontrou algo
                res.send(results);
            }else{
                res.status(204).json({resposta: "Sem item cadastrado"});
            }
        }
    )
});

backend.post("/estoque/cadastrar", (req, res) => {
    banco.query("INSERT INTO estoque (local, tipo, quantidade, data, produtos_codigo) " +
        " VALUES (?, ?, ?, ?, ?);",
        [req.body.local, req.body.tipo, req.body.quantidade, req.body.data, req.body.produto_codigo],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro ao cadastrar"})
            }
            if(results.affectedRows != 0){
                res.status(200).json({resposta: "Cadastrado!"})
            }else{
                res.status(400).json({resposta: "Erro ao cadastrar!"})
            }
        }
    )
})

backend.delete("/estoque/apagar/:id", (req, res) => {
    banco.query("DELETE FROM estoque WHERE id = ?;",
        [req.params.id],
        function(error, results, fields){
            if(error){
                res.status(500).json({resposta: "Erro ao apagar"})
            }
            if(results.affectedRows != 0){
                res.status(200).json({resposta: "Removido!"})
            }else{
                res.status(400).json({resposta: "Erro ao apagar!"})
            }
        }
    )
})


//Iniciar o backend
backend.listen(3000, () =>{
    console.log("Iniciado com sucesso");
})