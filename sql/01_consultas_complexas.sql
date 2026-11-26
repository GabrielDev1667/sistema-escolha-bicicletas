-- ============================================================
-- PARTE 1: TRÊS CONSULTAS COMPLEXAS
-- Disciplina: Banco de Dados - Prof. Edicarsia
-- Projeto: Sistema de Escolha de Bicicletas
-- ============================================================

-- ------------------------------------------------------------
-- CONSULTA 1 (mínimo 3 tabelas)
-- Objetivo: Listar o nome do interessado, a cor e o quadro da 
-- bicicleta que ele escolheu, junto com a data da escolha.
-- Tabelas usadas: interessados + escolhas + bicicletas
-- ------------------------------------------------------------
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
ORDER BY e.data_escolha DESC;


-- ------------------------------------------------------------
-- CONSULTA 2 (mínimo 2 tabelas)
-- Objetivo: Mostrar quantas bicicletas cada interessado já 
-- escolheu, ordenado do que mais escolheu para o que menos escolheu.
-- Tabelas usadas: interessados + escolhas
-- ------------------------------------------------------------
SELECT 
    i.id_interessado,
    i.nome,
    i.email,
    COUNT(e.id_escolha) AS total_escolhas
FROM interessados i
LEFT JOIN escolhas e 
    ON i.id_interessado = e.id_interessado
GROUP BY i.id_interessado, i.nome, i.email
ORDER BY total_escolhas DESC;


-- ------------------------------------------------------------
-- CONSULTA 3 (mínimo 2 tabelas)
-- Objetivo: Listar as bicicletas que ainda NÃO foram escolhidas 
-- por ninguém (bicicletas sem registro na tabela escolhas).
-- Tabelas usadas: bicicletas + escolhas
-- ------------------------------------------------------------
SELECT 
    b.codigo_bicicleta,
    b.quadro_bicicleta,
    b.cor_bicicleta,
    b.disponivel
FROM bicicletas b
LEFT JOIN escolhas e 
    ON b.codigo_bicicleta = e.codigo_bicicleta
WHERE e.id_escolha IS NULL
ORDER BY b.quadro_bicicleta, b.cor_bicicleta;
