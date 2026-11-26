const prisma = require('../config/database');

// Função auxiliar: determina o quadro ideal com base na altura
function determinarQuadroIdeal(altura) {
  if (altura >= 1.50 && altura <= 1.65) {
    return '15';
  } else if (altura > 1.65 && altura <= 1.75) {
    return '17';
  } else if (altura > 1.75) {
    return '18';
  }
  return null; // altura fora da faixa
}

// GET /interessados
// Lista todos os interessados
async function listarTodos(req, res) {
  try {
    const interessados = await prisma.interessado.findMany({
      orderBy: { nome: 'asc' }
    });
    res.json(interessados);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar interessados.' });
  }
}

// GET /interessados/:id
// Busca um interessado pelo ID
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(id) },
      include: {
        escolhas: {
          include: {
            bicicleta: true
          }
        }
      }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    // Adiciona o quadro ideal na resposta
    const quadroIdeal = determinarQuadroIdeal(interessado.altura);

    res.json({
      ...interessado,
      quadroIdeal
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar interessado.' });
  }
}

// POST /interessados
// Cadastra um novo interessado
async function criar(req, res) {
  try {
    const { nome, fone, email, altura } = req.body;

    // Validação
    if (!nome || !fone || !email || altura === undefined) {
      return res.status(400).json({ 
        erro: 'Nome, fone, email e altura são obrigatórios.' 
      });
    }

    if (altura < 1.50) {
      return res.status(400).json({ 
        erro: 'Altura mínima para escolha de bicicleta é 1.50m.' 
      });
    }

    // Verifica se o email já existe
    const existe = await prisma.interessado.findUnique({
      where: { email }
    });

    if (existe) {
      return res.status(400).json({ erro: 'Já existe um interessado com este email.' });
    }

    const novoInteressado = await prisma.interessado.create({
      data: {
        nome,
        fone,
        email,
        altura: Number(altura)
      }
    });

    const quadroIdeal = determinarQuadroIdeal(novoInteressado.altura);

    res.status(201).json({
      mensagem: 'Interessado cadastrado com sucesso!',
      interessado: novoInteressado,
      quadroIdeal: quadroIdeal + "''"
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar interessado.' });
  }
}

// PUT /interessados/:id
// Atualiza um interessado
async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { nome, fone, email, altura } = req.body;

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(id) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    const interessadoAtualizado = await prisma.interessado.update({
      where: { idInteressado: Number(id) },
      data: {
        nome: nome || interessado.nome,
        fone: fone || interessado.fone,
        email: email || interessado.email,
        altura: altura !== undefined ? Number(altura) : interessado.altura
      }
    });

    res.json({
      mensagem: 'Interessado atualizado com sucesso!',
      interessado: interessadoAtualizado
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar interessado.' });
  }
}

// DELETE /interessados/:id
// Remove um interessado
async function remover(req, res) {
  try {
    const { id } = req.params;

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(id) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    // Remove primeiro as escolhas dele (para não quebrar a FK)
    await prisma.escolha.deleteMany({
      where: { idInteressado: Number(id) }
    });

    await prisma.interessado.delete({
      where: { idInteressado: Number(id) }
    });

    res.json({ mensagem: 'Interessado removido com sucesso!' });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao remover interessado.' });
  }
}

// GET /interessados/:id/bicicletas-recomendadas
// Retorna as bicicletas disponíveis do quadro ideal do interessado
async function bicicletasRecomendadas(req, res) {
  try {
    const { id } = req.params;

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(id) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    const quadroIdeal = determinarQuadroIdeal(interessado.altura);

    if (!quadroIdeal) {
      return res.status(400).json({ 
        erro: 'Altura do interessado está fora das faixas suportadas (mínimo 1.50m).' 
      });
    }

    const bicicletas = await prisma.bicicleta.findMany({
      where: {
        quadroBicicleta: quadroIdeal,
        disponivel: true
      }
    });

    res.json({
      interessado: {
        id: interessado.idInteressado,
        nome: interessado.nome,
        altura: interessado.altura
      },
      quadroIdeal: quadroIdeal + "''",
      quantidadeDisponivel: bicicletas.length,
      bicicletas
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar bicicletas recomendadas.' });
  }
}

module.exports = {
  listarTodos,
  buscarPorId,
  criar,
  atualizar,
  remover,
  bicicletasRecomendadas,
  determinarQuadroIdeal
};
