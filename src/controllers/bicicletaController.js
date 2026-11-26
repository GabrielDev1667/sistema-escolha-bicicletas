const prisma = require('../config/database');

// GET /bicicletas
// Lista todas as bicicletas
async function listarTodas(req, res) {
  try {
    const bicicletas = await prisma.bicicleta.findMany({
      orderBy: { codigoBicicleta: 'asc' }
    });
    res.json(bicicletas);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao listar bicicletas.' });
  }
}

// GET /bicicletas/:codigo
// Busca uma bicicleta pelo código
async function buscarPorCodigo(req, res) {
  try {
    const { codigo } = req.params;

    const bicicleta = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta: codigo }
    });

    if (!bicicleta) {
      return res.status(404).json({ erro: 'Bicicleta não encontrada.' });
    }

    res.json(bicicleta);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar bicicleta.' });
  }
}

// GET /bicicletas/quadro/:quadro
// Consulta bicicletas por tamanho de quadro (exigência do professor)
async function buscarPorQuadro(req, res) {
  try {
    const { quadro } = req.params;

    const bicicletas = await prisma.bicicleta.findMany({
      where: { 
        quadroBicicleta: quadro,
        disponivel: true
      },
      orderBy: { corBicicleta: 'asc' }
    });

    res.json({
      quadro: quadro + "''",
      quantidade: bicicletas.length,
      bicicletas
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar bicicletas por quadro.' });
  }
}

// POST /bicicletas
// Cria uma nova bicicleta
async function criar(req, res) {
  try {
    const { codigoBicicleta, quadroBicicleta, corBicicleta } = req.body;

    // Validação
    if (!codigoBicicleta || !quadroBicicleta || !corBicicleta) {
      return res.status(400).json({ 
        erro: 'Código, quadro e cor são obrigatórios.' 
      });
    }

    // Valida o tamanho do quadro
    const quadrosValidos = ['15', '17', '18'];
    if (!quadrosValidos.includes(quadroBicicleta)) {
      return res.status(400).json({ 
        erro: 'Quadro inválido. Use: 15, 17 ou 18.' 
      });
    }

    // Verifica se o código já existe
    const existe = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta }
    });

    if (existe) {
      return res.status(400).json({ erro: 'Já existe uma bicicleta com este código.' });
    }

    const novaBicicleta = await prisma.bicicleta.create({
      data: {
        codigoBicicleta,
        quadroBicicleta,
        corBicicleta
      }
    });

    res.status(201).json({
      mensagem: 'Bicicleta cadastrada com sucesso!',
      bicicleta: novaBicicleta
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao criar bicicleta.' });
  }
}

// PUT /bicicletas/:codigo
// Atualiza uma bicicleta
async function atualizar(req, res) {
  try {
    const { codigo } = req.params;
    const { quadroBicicleta, corBicicleta, disponivel } = req.body;

    // Verifica se existe
    const bicicleta = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta: codigo }
    });

    if (!bicicleta) {
      return res.status(404).json({ erro: 'Bicicleta não encontrada.' });
    }

    // Valida quadro se foi enviado
    if (quadroBicicleta) {
      const quadrosValidos = ['15', '17', '18'];
      if (!quadrosValidos.includes(quadroBicicleta)) {
        return res.status(400).json({ 
          erro: 'Quadro inválido. Use: 15, 17 ou 18.' 
        });
      }
    }

    const bicicletaAtualizada = await prisma.bicicleta.update({
      where: { codigoBicicleta: codigo },
      data: {
        quadroBicicleta: quadroBicicleta || bicicleta.quadroBicicleta,
        corBicicleta: corBicicleta || bicicleta.corBicicleta,
        disponivel: disponivel !== undefined ? disponivel : bicicleta.disponivel
      }
    });

    res.json({
      mensagem: 'Bicicleta atualizada com sucesso!',
      bicicleta: bicicletaAtualizada
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao atualizar bicicleta.' });
  }
}

// DELETE /bicicletas/:codigo
// Remove uma bicicleta
async function remover(req, res) {
  try {
    const { codigo } = req.params;

    const bicicleta = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta: codigo }
    });

    if (!bicicleta) {
      return res.status(404).json({ erro: 'Bicicleta não encontrada.' });
    }

    // Verifica se tem escolhas vinculadas
    const temEscolhas = await prisma.escolha.count({
      where: { codigoBicicleta: codigo }
    });

    if (temEscolhas > 0) {
      return res.status(400).json({ 
        erro: 'Não é possível remover. Esta bicicleta possui escolhas registradas.' 
      });
    }

    await prisma.bicicleta.delete({
      where: { codigoBicicleta: codigo }
    });

    res.json({ mensagem: 'Bicicleta removida com sucesso!' });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao remover bicicleta.' });
  }
}

module.exports = {
  listarTodas,
  buscarPorCodigo,
  buscarPorQuadro,
  criar,
  atualizar,
  remover
};
