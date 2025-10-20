// Importações
const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config()

// Crio a aplicação Express
const app = express()
app.use(express.json())

// Conectar ao MongoDB
const DB_HOST = process.env.DB_HOST
const DB_USER = process.env.DB_USER
const DB_PASS = process.env.DB_PASS
const DB_NAME = process.env.DB_NAME

const url = `mongodb+srv://${DB_USER}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority&appName=Cluster0`

mongoose.connect(url)
  .then(() => console.log(" Conectado ao banco MongoDB!"))
  .catch((erro) => console.error(" Erro ao conectar ao MongoDB:", erro))

// Model (Schema de Livros)
const LivroModel = mongoose.model('Livros', new mongoose.Schema({
  titulo: { type: String, required: true },
  autor: { type: String, required: true },
  anoPublicacao: { type: Number, required: true },
  genero: { type: String, required: true },
  editora: { type: String, required: true },
  paginas: { type: Number, required: true },
  dataCadastro: { type: Date, default: Date.now }
}))

// ROTAS CRUD

//  Criar Livro
app.post('/livros', async (req, res) => {
  try {
    const livro = req.body
    const camposObrigatorios = ['titulo', 'autor', 'anoPublicacao', 'genero', 'editora', 'paginas']

    for (let campo of camposObrigatorios) {
      if (!livro[campo]) {
        return res.status(400).json({ erro: `O campo '${campo}' é obrigatório!` })
      }
    }

    const novoLivro = await LivroModel.create(livro)
    res.status(201).json({ mensagem: " Livro cadastrado com sucesso!", livro: novoLivro })
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao cadastrar o livro!", detalhes: erro.message })
  }
})

//  Listar todos os livros
app.get('/livros', async (req, res) => {
  try {
    const livros = await LivroModel.find()
    res.json(livros)
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao buscar livros!", detalhes: erro.message })
  }
})

// Buscar livro por ID
app.get('/livros/:id', async (req, res) => {
  try {
    const livro = await LivroModel.findById(req.params.id)
    if (!livro) {
      return res.status(404).json({ erro: "Livro não encontrado!" })
    }
    res.json(livro)
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao buscar livro!", detalhes: erro.message })
  }
})

//  Atualizar livro
app.put('/livros/:id', async (req, res) => {
  try {
    const livroAtualizado = await LivroModel.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!livroAtualizado) {
      return res.status(404).json({ erro: "Livro não encontrado!" })
    }
    res.json({ mensagem: "✅ Livro atualizado com sucesso!", livro: livroAtualizado })
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao atualizar livro!", detalhes: erro.message })
  }
})

//  Excluir livro
app.delete('/livros/:id', async (req, res) => {
  try {
    const livroDeletado = await LivroModel.findByIdAndDelete(req.params.id)
    if (!livroDeletado) {
      return res.status(404).json({ erro: "Livro não encontrado!" })
    }
    res.json({ mensagem: "🗑️ Livro removido com sucesso!" })
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao excluir livro!", detalhes: erro.message })
  }
})

// Iniciar servidor
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000")
})
