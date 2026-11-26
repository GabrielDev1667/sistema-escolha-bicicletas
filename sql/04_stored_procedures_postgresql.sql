-- ============================================================
-- STORED PROCEDURES / FUNCTIONS - POSTGRESQL
-- Disciplina: Banco de Dados - Prof. Edicarsia
-- ============================================================

-- ------------------------------------------------------------
-- PROCEDURE 1: sp_registrar_escolha
-- Recebe parâmetros e faz inserção + validação da regra de negócio
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION sp_registrar_escolha(
    p_id_interessado INT,
    p_codigo_bicicleta VARCHAR(20)
)
RETURNS TEXT AS $$
DECLARE
    v_altura DECIMAL(4,2);
    v_quadro_bicicleta VARCHAR(5);
    v_quadro_ideal VARCHAR(5);
    v_disponivel BOOLEAN;
BEGIN
    -- Busca altura do interessado
    SELECT altura INTO v_altura
    FROM interessados
    WHERE id_interessado = p_id_interessado;

    IF NOT FOUND THEN
        RETURN 'Erro: Interessado não encontrado';
    END IF;

    -- Busca dados da bicicleta
    SELECT quadro_bicicleta, disponivel
    INTO v_quadro_bicicleta, v_disponivel
    FROM bicicletas
    WHERE codigo_bicicleta = p_codigo_bicicleta;

    IF NOT FOUND THEN
        RETURN 'Erro: Bicicleta não encontrada';
    END IF;

    -- Calcula quadro ideal
    IF v_altura >= 1.50 AND v_altura <= 1.65 THEN
        v_quadro_ideal := '15';
    ELSIF v_altura > 1.65 AND v_altura <= 1.75 THEN
        v_quadro_ideal := '17';
    ELSIF v_altura > 1.75 THEN
        v_quadro_ideal := '18';
    ELSE
        RETURN 'Erro: Altura fora da faixa permitida';
    END IF;

    -- Valida quadro
    IF v_quadro_bicicleta != v_quadro_ideal THEN
        RETURN 'Erro: Quadro incompatível. Ideal = ' || v_quadro_ideal || ''', Bicicleta = ' || v_quadro_bicicleta || '''';
    END IF;

    IF v_disponivel = FALSE THEN
        RETURN 'Erro: Bicicleta indisponível';
    END IF;

    -- Insere a escolha
    INSERT INTO escolhas (id_interessado, codigo_bicicleta, data_escolha)
    VALUES (p_id_interessado, p_codigo_bicicleta, NOW());

    -- Marca como indisponível
    UPDATE bicicletas
    SET disponivel = FALSE
    WHERE codigo_bicicleta = p_codigo_bicicleta;

    RETURN 'Escolha registrada com sucesso!';
END;
$$ LANGUAGE plpgsql;


-- ------------------------------------------------------------
-- PROCEDURE 2: sp_relatorio_escolhas_por_quadro
-- Consulta complexa reutilizável
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION sp_relatorio_escolhas_por_quadro()
RETURNS TABLE (
    quadro_bicicleta VARCHAR,
    total_escolhas BIGINT,
    total_interessados_diferentes BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        b.quadro_bicicleta,
        COUNT(e.id_escolha) AS total_escolhas,
        COUNT(DISTINCT e.id_interessado) AS total_interessados_diferentes
    FROM bicicletas b
    LEFT JOIN escolhas e ON b.codigo_bicicleta = e.codigo_bicicleta
    GROUP BY b.quadro_bicicleta
    ORDER BY b.quadro_bicicleta;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- Exemplos de uso:
--
-- SELECT sp_registrar_escolha(1, 'BIKE002');
-- SELECT * FROM sp_relatorio_escolhas_por_quadro();
-- ============================================================
