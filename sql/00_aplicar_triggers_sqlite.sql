-- ============================================================
-- TRIGGERS COMPATÍVEIS COM SQLITE
-- Execute este arquivo no banco SQLite atual
-- ============================================================

-- Remove triggers antigos se existirem
DROP TRIGGER IF EXISTS trg_marca_bicicleta_indisponivel;
DROP TRIGGER IF EXISTS trg_libera_bicicleta;

-- TRIGGER 1: Quando uma escolha é feita, a bicicleta fica indisponível
CREATE TRIGGER trg_marca_bicicleta_indisponivel
AFTER INSERT ON escolhas
BEGIN
    UPDATE bicicletas
    SET disponivel = 0
    WHERE codigo_bicicleta = NEW.codigo_bicicleta;
END;

-- TRIGGER 2: Quando uma escolha é removida, a bicicleta volta a ficar disponível
CREATE TRIGGER trg_libera_bicicleta
AFTER DELETE ON escolhas
BEGIN
    UPDATE bicicletas
    SET disponivel = 1
    WHERE codigo_bicicleta = OLD.codigo_bicicleta;
END;
