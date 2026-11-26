const express = require('express');
const router = express.Router();

// Controllers
const authController = require('../controllers/authController');
const bicicletaController = require('../controllers/bicicletaController');
const interessadoController = require('../controllers/interessadoController');
const escolhaController = require('../controllers/escolhaController');
const bancoDadosController = require('../controllers/bancoDadosController');

// Middleware de autenticação
const { autenticarToken } = require('../middlewares/auth');

// ============================================
// ROTAS DE AUTENTICAÇÃO (públicas)
// ============================================
router.post('/auth/registrar', authController.registrar);
router.post('/auth/login', authController.login);

// ============================================
// ROTAS DE BICICLETAS
// ============================================
router.get('/bicicletas', bicicletaController.listarTodas);
router.get('/bicicletas/quadro/:quadro', bicicletaController.buscarPorQuadro); // consulta por quadro
router.get('/bicicletas/:codigo', bicicletaController.buscarPorCodigo);
router.post('/bicicletas', autenticarToken, bicicletaController.criar);        // protegida
router.put('/bicicletas/:codigo', autenticarToken, bicicletaController.atualizar);
router.delete('/bicicletas/:codigo', autenticarToken, bicicletaController.remover);

// ============================================
// ROTAS DE INTERESSADOS
// ============================================
router.get('/interessados', interessadoController.listarTodos);
router.get('/interessados/:id', interessadoController.buscarPorId);
router.get('/interessados/:id/bicicletas-recomendadas', interessadoController.bicicletasRecomendadas);
router.post('/interessados', interessadoController.criar);
router.put('/interessados/:id', autenticarToken, interessadoController.atualizar);
router.delete('/interessados/:id', autenticarToken, interessadoController.remover);

// ============================================
// ROTAS DE ESCOLHAS
// ============================================
router.get('/escolhas', escolhaController.listarTodas);
router.get('/escolhas/interessado/:id', escolhaController.buscarPorInteressado); // consulta por interessado
router.post('/escolhas', escolhaController.criar);
router.delete('/escolhas/:id', autenticarToken, escolhaController.remover);

// ============================================
// ROTAS DA PARTE DE BANCO DE DADOS (Prof. Edicarsia)
// ============================================

// 3 Consultas Complexas
router.get('/bd/consulta1', bancoDadosController.consulta1); // 3 tabelas
router.get('/bd/consulta2', bancoDadosController.consulta2); // 2 tabelas
router.get('/bd/consulta3', bancoDadosController.consulta3); // 2 tabelas

// 2 Views
router.get('/bd/view/resumo-interessado', bancoDadosController.viewResumoInteressado);
router.get('/bd/view/bicicletas-mais-escolhidas', bancoDadosController.viewBicicletasMaisEscolhidas);

// 2 Procedures (simuladas no backend por limitação do SQLite)
router.post('/bd/procedure/registrar-escolha', bancoDadosController.procedureRegistrarEscolha);
router.get('/bd/procedure/relatorio-por-quadro', bancoDadosController.procedureRelatorioPorQuadro);

// Aplicar Triggers no SQLite
router.post('/bd/aplicar-triggers', bancoDadosController.aplicarTriggers);

// Rota de teste / saúde da API
router.get('/', (req, res) => {
  res.json({
    projeto: 'Sistema de Escolha de Bicicletas',
    disciplina: 'Server-Side + Banco de Dados (N3)',
    status: 'API funcionando!',
    endpoints: {
      autenticacao: ['POST /auth/registrar', 'POST /auth/login'],
      bicicletas: ['GET /bicicletas', 'GET /bicicletas/quadro/:quadro', 'POST /bicicletas (JWT)', '...'],
      interessados: ['GET /interessados', 'POST /interessados', '...'],
      escolhas: ['GET /escolhas', 'GET /escolhas/interessado/:id', 'POST /escolhas', '...'],
      bancoDeDados: [
        'GET /bd/consulta1',
        'GET /bd/consulta2',
        'GET /bd/consulta3',
        'GET /bd/view/resumo-interessado',
        'GET /bd/view/bicicletas-mais-escolhidas',
        'POST /bd/procedure/registrar-escolha',
        'GET /bd/procedure/relatorio-por-quadro',
        'POST /bd/aplicar-triggers'
      ]
    }
  });
});

module.exports = router;
