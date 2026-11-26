-- ============================================================
-- PARTE 3: DOIS TRIGGERS
-- ============================================================

-- ------------------------------------------------------------
-- TRIGGER 1: trg_marca_bicicleta_indisponivel
-- Evento: AFTER INSERT na tabela escolhas
-- Objetivo: Quando uma bicicleta é escolhida, ela automaticamente 
-- passa a ficar marcada como indisponível (disponivel = 0).
-- Isso evita que a mesma bicicleta seja escolhida por várias 
-- pessoas ao mesmo tempo (regra de negócio extra).
-- ------------------------------------------------------------

-- SQLite version
CREATE TRIGGER IF NOT EXISTS trg_marca_bicicleta_indisponivel
AFTER INSERT ON escolhas
BEGIN
    UPDATE bicicletas
    SET disponivel = 0
    WHERE codigo_bicicleta = NEW.codigo_bicicleta;
END;


-- ------------------------------------------------------------
-- TRIGGER 2: trg_log_exclusao_escolha
-- Evento: AFTER DELETE na tabela escolhas
-- Objetivo: Quando uma escolha é cancelada (deletada), a 
-- bicicleta volta a ficar disponível automaticamente.
-- ------------------------------------------------------------

CREATE TRIGGER IF NOT EXISTS trg_libera_bicicleta
AFTER DELETE ON escolhas
BEGIN
    UPDATE bicicletas
    SET disponivel = 1
    WHERE codigo_bicicleta = OLD.codigo_bicicleta;
END;
