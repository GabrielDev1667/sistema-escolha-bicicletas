-- ============================================================
-- PARTE 2: DUAS VIEWS
-- Observação: Não podem ser iguais às consultas da atividade 1
-- ============================================================

-- ------------------------------------------------------------
-- VIEW 1: vw_resumo_interessado
-- Objetivo: Facilitar a consulta de um "perfil resumido" do 
-- interessado, já trazendo o quadro ideal calculado e quantas 
-- bicicletas ele já escolheu. Útil para telas de atendimento.
-- ------------------------------------------------------------
CREATE VIEW vw_resumo_interessado AS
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
    COUNT(e.id_escolha) AS quantidade_escolhas
FROM interessados i
LEFT JOIN escolhas e ON i.id_interessado = e.id_interessado
GROUP BY i.id_interessado, i.nome, i.email, i.fone, i.altura;


-- ------------------------------------------------------------
-- VIEW 2: vw_bicicletas_mais_escolhidas
-- Objetivo: Mostrar ranking das bicicletas mais escolhidas, 
-- facilitando análises de preferência dos clientes.
-- ------------------------------------------------------------
CREATE VIEW vw_bicicletas_mais_escolhidas AS
SELECT 
    b.codigo_bicicleta,
    b.quadro_bicicleta,
    b.cor_bicicleta,
    COUNT(e.id_escolha) AS total_escolhas
FROM bicicletas b
LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
GROUP BY b.codigo_bicicleta, b.quadro_bicicleta, b.cor_bicicleta
ORDER BY total_escolhas DESC;
