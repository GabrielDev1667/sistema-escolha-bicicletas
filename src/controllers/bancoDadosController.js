const prisma = require('../config/database');

// Converte BigInt retornado por COUNT() no PostgreSQL para Number no JSON
function serialize(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === 'bigint' ? Number(value) : value
    )
  );
}

// ============================================================================
// 1. TRÊS CONSULTAS COMPLEXAS
// ============================================================================

// Consulta 1: Três tabelas (interessados + escolhas + bicicletas) com INNER JOIN
async function consulta1(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT
        i.nome AS nome_interessado,
        i.altura AS altura_interessado,
        b.codigo_bicicleta,
        b.cor_bicicleta,
        b.quadro_bicicleta,
        e.data_escolha
      FROM interessados i
      INNER JOIN escolhas e ON i.id_interessado = e.id_interessado
      INNER JOIN bicicletas b ON e.codigo_bicicleta = b.codigo_bicicleta
      ORDER BY e.data_escolha DESC
    `;

    res.json({
      titulo: 'Consulta 1 - Três tabelas',
      tabelas: ['interessados', 'escolhas', 'bicicletas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao executar Consulta 1', detalhe: erro.message });
  }
}

// Consulta 2: Duas tabelas (interessados + escolhas) com LEFT JOIN, COUNT e GROUP BY
async function consulta2(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT
        i.id_interessado,
        i.nome,
        i.email,
        COUNT(e.id_escolha)::int AS total_escolhas
      FROM interessados i
      LEFT JOIN escolhas e ON i.id_interessado = e.id_interessado
      GROUP BY i.id_interessado, i.nome, i.email
      ORDER BY total_escolhas DESC
    `;

    res.json({
      titulo: 'Consulta 2 - Duas tabelas',
      tabelas: ['interessados', 'escolhas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao executar Consulta 2', detalhe: erro.message });
  }
}

// Consulta 3: Duas tabelas (bicicletas + escolhas) com LEFT JOIN e IS NULL
async function consulta3(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT
        b.codigo_bicicleta,
        b.quadro_bicicleta,
        b.cor_bicicleta,
        b.disponivel
      FROM bicicletas b
      LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
      WHERE e.id_escolha IS NULL
      ORDER BY b.quadro_bicicleta, b.cor_bicicleta
    `;

    res.json({
      titulo: 'Consulta 3 - Duas tabelas',
      tabelas: ['bicicletas', 'escolhas'],
      total: resultado.length,
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao executar Consulta 3', detalhe: erro.message });
  }
}

// ============================================================================
// 2. DUAS VIEWS (Consultando diretamente as Views criadas no PostgreSQL)
// ============================================================================

async function viewResumoInteressado(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT * FROM vw_resumo_interessado
    `;

    res.json({
      titulo: 'View 1 - vw_resumo_interessado',
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao consultar View 1', detalhe: erro.message });
  }
}

async function viewBicicletasMaisEscolhidas(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT * FROM vw_bicicletas_mais_escolhidas
    `;

    res.json({
      titulo: 'View 2 - vw_bicicletas_mais_escolhidas',
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao consultar View 2', detalhe: erro.message });
  }
}

// ============================================================================
// 3. DOIS TRIGGERS (Aplica/recria os gatilhos no PostgreSQL pela API)
// ============================================================================

async function aplicarTriggers(req, res) {
  try {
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
      mensagem: 'Triggers PostgreSQL aplicados com sucesso na tabela escolhas!'
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao aplicar triggers', detalhe: erro.message });
  }
}

// ============================================================================
// 4. DUAS STORED PROCEDURES / FUNCTIONS (Executando as funções do PostgreSQL)
// ============================================================================

async function procedureRegistrarEscolha(req, res) {
  try {
    const { idInteressado, codigoBicicleta } = req.body;

    if (!idInteressado || !codigoBicicleta) {
      return res.status(400).json({
        erro: 'Informe idInteressado e codigoBicicleta.'
      });
    }

    const resultado = await prisma.$queryRaw`
      SELECT sp_registrar_escolha(${Number(idInteressado)}::int, ${String(codigoBicicleta)}::varchar) AS retorno
    `;

    const mensagem = resultado[0]?.retorno || '';

    if (mensagem.startsWith('Erro:')) {
      return res.status(400).json({
        titulo: 'Procedure 1 - sp_registrar_escolha',
        erro: mensagem
      });
    }

    res.status(201).json({
      titulo: 'Procedure 1 - sp_registrar_escolha',
      mensagem
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao executar procedure', detalhe: erro.message });
  }
}

async function procedureRelatorioPorQuadro(req, res) {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT * FROM sp_relatorio_escolhas_por_quadro()
    `;

    res.json({
      titulo: 'Procedure 2 - sp_relatorio_escolhas_por_quadro',
      dados: serialize(resultado)
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao executar procedure de relatório', detalhe: erro.message });
  }
}

module.exports = {
  consulta1,
  consulta2,
  consulta3,
  viewResumoInteressado,
  viewBicicletasMaisEscolhidas,
  aplicarTriggers,
  procedureRegistrarEscolha,
  procedureRelatorioPorQuadro
};