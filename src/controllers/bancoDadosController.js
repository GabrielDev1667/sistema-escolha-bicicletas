const prisma = require('../config/database');

// Helper: converte BigInt para Number (necessário no PostgreSQL + Prisma)
function serialize(obj) {
  return JSON.parse(JSON.stringify(obj, (key, value) =>
    typeof value === 'bigint' ? Number(value) : value
  ));
}

// ============================================================
// CONSULTAS COMPLEXAS
// ============================================================

/**
 * CONSULTA 1 - 3 tabelas
 * Lista interessado + bicicleta escolhida + data
 */
async function consulta1(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        i.nome              AS nome_interessado,
        i.altura            AS altura_interessado,
        b.codigo_bicicleta,
        b.cor_bicicleta,
        b.quadro_bicicleta,
        e.data_escolha
      FROM interessados i
      INNER JOIN escolhas e 
        ON i.id_interessado = e.id_interessado
      INNER JOIN bicicletas b 
        ON e.codigo_bicicleta = b.codigo_bicicleta
      ORDER BY e.data_escolha DESC
    `;

    res.json({
      titulo: 'Consulta 1 - Três tabelas',
      objetivo: 'Listar o nome do interessado, a cor e o quadro da bicicleta que ele escolheu, junto com a data da escolha.',
      tabelas: ['interessados', 'escolhas', 'bicicletas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao executar Consulta 1', detalhe: erro.message });
  }
}

/**
 * CONSULTA 2 - 2 tabelas
 * Quantidade de escolhas por interessado
 */
async function consulta2(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        i.id_interessado,
        i.nome,
        i.email,
        COUNT(e.id_escolha)::int AS total_escolhas
      FROM interessados i
      LEFT JOIN escolhas e 
        ON i.id_interessado = e.id_interessado
      GROUP BY i.id_interessado, i.nome, i.email
      ORDER BY total_escolhas DESC
    `;

    res.json({
      titulo: 'Consulta 2 - Duas tabelas',
      objetivo: 'Mostrar quantas bicicletas cada interessado já escolheu.',
      tabelas: ['interessados', 'escolhas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao executar Consulta 2', detalhe: erro.message });
  }
}

/**
 * CONSULTA 3 - 2 tabelas
 * Bicicletas que ainda não foram escolhidas
 */
async function consulta3(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        b.codigo_bicicleta,
        b.quadro_bicicleta,
        b.cor_bicicleta,
        b.disponivel
      FROM bicicletas b
      LEFT JOIN escolhas e 
        ON b.codigo_bicicleta = e.codigo_bicicleta
      WHERE e.id_escolha IS NULL
      ORDER BY b.quadro_bicicleta, b.cor_bicicleta
    `;

    res.json({
      titulo: 'Consulta 3 - Duas tabelas',
      objetivo: 'Listar as bicicletas que ainda NÃO foram escolhidas por ninguém.',
      tabelas: ['bicicletas', 'escolhas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao executar Consulta 3', detalhe: erro.message });
  }
}

// ============================================================
// VIEWS
// ============================================================

async function viewResumoInteressado(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        i.id_interessado,
        i.nome,
        i.email,
        i.fone,
        i.altura,
        CASE 
          WHEN i.altura >= 1.50 AND i.altura <= 1.65 THEN '15'
          WHEN i.altura > 1.65 AND i.altura <= 1.75 THEN '17'
          WHEN i.altura > 1.75 THEN '18'
          ELSE 'Fora da faixa'
        END AS quadro_ideal,
        COUNT(e.id_escolha)::int AS quantidade_escolhas
      FROM interessados i
      LEFT JOIN escolhas e ON i.id_interessado = e.id_interessado
      GROUP BY i.id_interessado, i.nome, i.email, i.fone, i.altura
    `;

    res.json({
      titulo: 'View 1 - vw_resumo_interessado',
      objetivo: 'Perfil resumido do interessado com quadro ideal e quantidade de escolhas.',
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao consultar View 1', detalhe: erro.message });
  }
}

async function viewBicicletasMaisEscolhidas(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        b.codigo_bicicleta,
        b.quadro_bicicleta,
        b.cor_bicicleta,
        COUNT(e.id_escolha)::int AS total_escolhas
      FROM bicicletas b
      LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
      GROUP BY b.codigo_bicicleta, b.quadro_bicicleta, b.cor_bicicleta
      ORDER BY total_escolhas DESC
    `;

    res.json({
      titulo: 'View 2 - vw_bicicletas_mais_escolhidas',
      objetivo: 'Ranking das bicicletas mais escolhidas.',
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao consultar View 2', detalhe: erro.message });
  }
}

// ============================================================
// PROCEDURES (simuladas no backend)
// ============================================================

async function procedureRegistrarEscolha(req, res) {
  try {
    const { idInteressado, codigoBicicleta } = req.body;

    if (!idInteressado || !codigoBicicleta) {
      return res.status(400).json({ erro: 'idInteressado e codigoBicicleta são obrigatórios' });
    }

    const interessado = await prisma.interessado.findUnique({
      where: { idInteressado: Number(idInteressado) }
    });

    if (!interessado) {
      return res.status(404).json({ erro: 'Interessado não encontrado' });
    }

    const bicicleta = await prisma.bicicleta.findUnique({
      where: { codigoBicicleta }
    });

    if (!bicicleta) {
      return res.status(404).json({ erro: 'Bicicleta não encontrada' });
    }

    if (!bicicleta.disponivel) {
      return res.status(400).json({ erro: 'Bicicleta indisponível' });
    }

    let quadroIdeal;
    if (interessado.altura >= 1.50 && interessado.altura <= 1.65) quadroIdeal = '15';
    else if (interessado.altura > 1.65 && interessado.altura <= 1.75) quadroIdeal = '17';
    else if (interessado.altura > 1.75) quadroIdeal = '18';
    else {
      return res.status(400).json({ erro: 'Altura fora da faixa permitida' });
    }

    if (bicicleta.quadroBicicleta !== quadroIdeal) {
      return res.status(400).json({
        erro: 'Quadro incompatível',
        detalhe: `Interessado precisa de quadro ${quadroIdeal}'', bicicleta tem ${bicicleta.quadroBicicleta}''`
      });
    }

    const escolha = await prisma.escolha.create({
      data: {
        idInteressado: Number(idInteressado),
        codigoBicicleta
      },
      include: {
        interessado: true,
        bicicleta: true
      }
    });

    res.status(201).json({
      titulo: 'Procedure 1 - sp_registrar_escolha',
      objetivo: 'Registra escolha validando regra de negócio e marca bicicleta como indisponível.',
      mensagem: 'Escolha registrada com sucesso via procedure',
      escolha
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao executar procedure de registro de escolha', detalhe: erro.message });
  }
}

async function procedureRelatorioPorQuadro(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT 
        b.quadro_bicicleta,
        COUNT(e.id_escolha)::int AS total_escolhas,
        COUNT(DISTINCT e.id_interessado)::int AS total_interessados_diferentes
      FROM bicicletas b
      LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
      GROUP BY b.quadro_bicicleta
      ORDER BY b.quadro_bicicleta
    `;

    res.json({
      titulo: 'Procedure 2 - sp_relatorio_escolhas_por_quadro',
      objetivo: 'Relatório de quantas escolhas foram feitas para cada tamanho de quadro.',
      dados: serialize(resultado)
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao executar procedure de relatório', detalhe: erro.message });
  }
}

// ============================================================
// Aplicar Triggers
// ============================================================
async function aplicarTriggers(req, res) {
  try {
    // Versão PostgreSQL
    await prisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION fn_marca_bicicleta_indisponivel()
      RETURNS TRIGGER AS $$
      BEGIN
          UPDATE bicicletas
          SET disponivel = FALSE
          WHERE codigo_bicicleta = NEW.codigo_bicicleta;
          RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await prisma.$executeRawUnsafe(`
      DROP TRIGGER IF EXISTS trg_marca_bicicleta_indisponivel ON escolhas;
      CREATE TRIGGER trg_marca_bicicleta_indisponivel
      AFTER INSERT ON escolhas
      FOR EACH ROW
      EXECUTE FUNCTION fn_marca_bicicleta_indisponivel();
    `);

    await prisma.$executeRawUnsafe(`
      CREATE OR REPLACE FUNCTION fn_libera_bicicleta()
      RETURNS TRIGGER AS $$
      BEGIN
          UPDATE bicicletas
          SET disponivel = TRUE
          WHERE codigo_bicicleta = OLD.codigo_bicicleta;
          RETURN OLD;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await prisma.$executeRawUnsafe(`
      DROP TRIGGER IF EXISTS trg_libera_bicicleta ON escolhas;
      CREATE TRIGGER trg_libera_bicicleta
      AFTER DELETE ON escolhas
      FOR EACH ROW
      EXECUTE FUNCTION fn_libera_bicicleta();
    `);

    res.json({
      mensagem: 'Triggers aplicados com sucesso no PostgreSQL!',
      triggers: [
        'trg_marca_bicicleta_indisponivel (AFTER INSERT em escolhas)',
        'trg_libera_bicicleta (AFTER DELETE em escolhas)'
      ]
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao aplicar triggers', detalhe: erro.message });
  }
}

module.exports = {
  consulta1,
  consulta2,
  consulta3,
  viewResumoInteressado,
  viewBicicletasMaisEscolhidas,
  procedureRegistrarEscolha,
  procedureRelatorioPorQuadro,
  aplicarTriggers
};
