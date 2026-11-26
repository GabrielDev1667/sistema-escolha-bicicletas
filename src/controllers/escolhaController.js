const prisma = require('../config/database');
const { determinarQuadroIdeal } = require('./interessadoController');

// GET /escolhas
// Lista todas as escolhas (com dados do interessado e da bicicleta)
async function listarTodas(req, res) {
  try {
    const escolhas = await prisma.escolha.findMany({
      include: {
        interessado: {
          select: {
            idInteressado: true,
            nome: true,
            email: true,
            altura: true
          }
        },
        bicicleta: true
      },
      orderBy: { dataEscolha: 'desc' }
    });

    res.json(escolhas);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar escolhas.' });
  }
}

// GET /escolhas/interessado/:id
// Consulta as escolhas de um interessado específico (exigência do professor)
async function buscarPorInteressado(req, res) {
  try {
    const { id } = req.params;

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(id) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    const escolhas = await prisma.escolha.findMany({
      where: { idInteressado: Number(id) },
      include: {
        bicicleta: true
      },
      orderBy: { dataEscolha: 'desc' }
    });

    res.json({
      interessado: {
        id: interessado.idInteressado,
        nome: interessado.nome,
        email: interessado.email,
        altura: interessado.altura
      },
      totalEscolhas: escolhas.length,
      escolhas
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar escolhas do interessado.' });
  }
}

// POST /escolhas
// Realiza a escolha de uma bicicleta por um interessado
// Aplica a regra de negócio do tamanho do quadro x altura
async function criar(req, res) {
  try {
    const { idInteressado, codigoBicicleta } = req.body;

    if (!idInteressado || !codigoBicicleta) {
      return res.status(400).json({ 
        erro: 'idInteressado e codigoBicicleta são obrigatórios.' 
      });
    }

    // Busca o interessado
    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(idInteressado) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado.' });
    }

    // Busca a bicicleta
    const bicicleta = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta }
    });

    if (!bicicleta) {
      return res.status(404).json({ erro: 'Bicicleta não encontrada.' });
    }

    if (!bicicleta.disponivel) {
      return res.status(400).json({ erro: 'Esta bicicleta não está disponível.' });
    }

    // === REGRA DE NEGÓCIO PRINCIPAL ===
    // Verifica se o quadro da bicicleta é adequado para a altura do interessado
    const quadroIdeal = determinarQuadroIdeal(interessado.altura);

    if (!quadroIdeal) {
      return res.status(400).json({ 
        erro: 'Altura do interessado está fora das faixas suportadas (mínimo 1.50m).' 
      });
    }

    if (bicicleta.quadroBicicleta !== quadroIdeal) {
      return res.status(400).json({
        erro: `Quadro incompatível!`,
        detalhe: `O interessado tem ${interessado.altura}m de altura e precisa de quadro ${quadroIdeal}''. A bicicleta escolhida tem quadro ${bicicleta.quadroBicicleta}''.`,
        quadroIdeal: quadroIdeal + "''",
        quadroBicicleta: bicicleta.quadroBicicleta + "''"
      });
    }

    // Verifica se essa escolha já foi feita (mesmo interessado + mesma bicicleta)
    const escolhaExistente = await prisma.escolha.findFirst({
      where: {
        idInteressado: Number(idInteressado),
        codigoBicicleta
      }
    });

    if (escolhaExistente) {
      return res.status(400).json({ 
        erro: 'Este interessado já escolheu esta bicicleta anteriormente.' 
      });
    }

    // Cria a escolha
    const novaEscolha = await prisma.escolha.create({
      data: {
        idInteressado: Number(idInteressado),
        codigoBicicleta
      },
      include: {
        interessado: {
          select: { nome: true, altura: true }
        },
        bicicleta: true
      }
    });

    res.status(201).json({
      mensagem: 'Escolha realizada com sucesso!',
      escolha: novaEscolha
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao registrar escolha.' });
  }
}

// DELETE /escolhas/:id
// Cancela/remove uma escolha
async function remover(req, res) {
  try {
    const { id } = req.params;

    const escolha = await prisma.escolha.findUnique({
      where: { idEscolha: Number(id) }
    });

    if (!escolha) {
      return res.status(404).json({ erro: 'Escolha não encontrada.' });
    }

    await prisma.escolha.delete({
      where: { idEscolha: Number(id) }
    });

    res.json({ mensagem: 'Escolha removida com sucesso!' });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao remover escolha.' });
  }
}

module.exports = {
  listarTodas,
  buscarPorInteressado,
  criar,
  remover
};
