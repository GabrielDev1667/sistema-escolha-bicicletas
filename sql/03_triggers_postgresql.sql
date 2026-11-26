-- ============================================================
-- TRIGGERS - POSTGRESQL
-- ============================================================

-- Função que será chamada pelo Trigger 1
CREATE OR REPLACE FUNCTION fn_marca_bicicleta_indisponivel()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE bicicletas
    SET disponivel = FALSE
    WHERE codigo_bicicleta = NEW.codigo_bicicleta;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER 1: Depois de inserir uma escolha, marca a bicicleta como indisponível
DROP TRIGGER IF EXISTS trg_marca_bicicleta_indisponivel ON escolhas;
CREATE TRIGGER trg_marca_bicicleta_indisponivel
AFTER INSERT ON escolhas
FOR EACH ROW
EXECUTE FUNCTION fn_marca_bicicleta_indisponivel();


-- Função que será chamada pelo Trigger 2
CREATE OR REPLACE FUNCTION fn_libera_bicicleta()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE bicicletas
    SET disponivel = TRUE
    WHERE codigo_bicicleta = OLD.codigo_bicicleta;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER 2: Depois de deletar uma escolha, libera a bicicleta
DROP TRIGGER IF EXISTS trg_libera_bicicleta ON escolhas;
CREATE TRIGGER trg_libera_bicicleta
AFTER DELETE ON escolhas
FOR EACH ROW
EXECUTE FUNCTION fn_libera_bicicleta();
