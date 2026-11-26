require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globais
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve os arquivos da interface visual (pasta public)
app.use(express.static(path.join(__dirname, '../public')));

// Rotas da API
app.use('/api', routes);

// Rota principal → abre a interface visual
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Tratamento de rota não encontrada
app.use((req, res) => {
  res.status(404).json({ 
    erro: 'Rota não encontrada.',
    dica: 'Use /api para a API ou / para a interface visual.'
  });
});

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  Sistema de Escolha de Bicicletas`);
  console.log(`  Interface visual: http://localhost:${PORT}`);
  console.log(`  API:              http://localhost:${PORT}/api`);
  console.log(`========================================`);
});
