-- ============================================================
-- PARTE 4: DUAS STORED PROCEDURES
-- Observação importante:
-- O SQLite NÃO possui suporte nativo a Stored Procedures.
-- Os códigos abaixo estão no padrão MySQL/PostgreSQL (como a 
-- maioria dos cursos de Banco de Dados espera).
-- No nosso projeto (SQLite + Prisma) implementamos a mesma 
-- lógica através de funções no backend (controllers) e também 
-- disponibilizamos rotas na API para executar essas operações.
-- ============================================================


-- ------------------------------------------------------------
-- PROCEDURE 1: sp_registrar_escolha
-- Objetivo: Registrar uma nova escolha de bicicleta validando 
-- a regra de negócio (altura x quadro) e já marcando a 
-- bicicleta como indisponível.
-- Recebe parâmetros: id do interessado e código da bicicleta.
-- Tipo: Procedure com parâmetros + operação de inserção.
-- ------------------------------------------------------------

DELIMITER //

CREATE PROCEDURE sp_registrar_escolha (
    IN p_id_interessado INT,
    IN p_codigo_bicicleta VARCHAR(20)
)
BEGIN
    DECLARE v_altura DECIMAL(3,2);
    DECLARE v_quadro_bicicleta VARCHAR(5);
    DECLARE v_quadro_ideal VARCHAR(5);
    DECLARE v_disponivel TINYINT;

    -- Busca a altura do interessado
    SELECT altura INTO v_altura
    FROM interessados
    WHERE id_interessado = p_id_interessado;

    -- Busca dados da bicicleta
    SELECT quadro_bicicleta, disponivel
    INTO v_quadro_bicicleta, v_disponivel
    FROM bicicletas
    WHERE codigo_bicicleta = p_codigo_bicicleta;

    -- Calcula o quadro ideal
    IF v_altura >= 1.50 AND v_altura <= 1.65 THEN
        SET v_quadro_ideal = '15';
    ELSEIF v_altura > 1.65 AND v_altura <= 1.75 THEN
        SET v_quadro_ideal = '17';
    ELSEIF v_altura > 1.75 THEN
        SET v_quadro_ideal = '18';
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Altura fora da faixa permitida';
    END IF;

    -- Validações
    IF v_quadro_bicicleta != v_quadro_ideal THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quadro da bicicleta incompatível com a altura do interessado';
    END IF;

    IF v_disponivel = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Bicicleta indisponível';
    END IF;

    -- Insere a escolha
    INSERT INTO escolhas (id_interessado, codigo_bicicleta, data_escolha)
    VALUES (p_id_interessado, p_codigo_bicicleta, NOW());

    -- Marca a bicicleta como indisponível
    UPDATE bicicletas
    SET disponivel = 0
    WHERE codigo_bicicleta = p_codigo_bicicleta;

END //

DELIMITER ;


-- ------------------------------------------------------------
-- PROCEDURE 2: sp_relatorio_escolhas_por_quadro
-- Objetivo: Gerar um relatório de quantas escolhas foram feitas 
-- para cada tamanho de quadro. É uma consulta mais complexa e 
-- reutilizável (pode ser chamada várias vezes).
-- Tipo: Procedure de consulta complexa.
-- ------------------------------------------------------------

DELIMITER //

CREATE PROCEDURE sp_relatorio_escolhas_por_quadro ()
BEGIN
    SELECT 
        b.quadro_bicicleta,
        COUNT(e.id_escolha) AS total_escolhas,
        COUNT(DISTINCT e.id_interessado) AS total_interessados_diferentes
    FROM bicicletas b
    LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
    GROUP BY b.quadro_bicicleta
    ORDER BY b.quadro_bicicleta;
END //

DELIMITER ;
