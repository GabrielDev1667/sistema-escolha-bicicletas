# Parte de Banco de Dados - Professora Edicarsia

## O que foi implementado

### 1. Três Consultas Complexas

| Consulta | Tabelas | Objetivo | Rota na API |
|----------|---------|----------|-------------|
| Consulta 1 | 3 tabelas (interessados + escolhas + bicicletas) | Lista interessado + bicicleta escolhida + data | `GET /api/bd/consulta1` |
| Consulta 2 | 2 tabelas (interessados + escolhas) | Quantidade de escolhas por interessado | `GET /api/bd/consulta2` |
| Consulta 3 | 2 tabelas (bicicletas + escolhas) | Bicicletas que ainda não foram escolhidas | `GET /api/bd/consulta3` |

### 2. Duas Views

| View | Objetivo | Rota na API |
|------|----------|-------------|
| vw_resumo_interessado | Perfil do interessado com quadro ideal e total de escolhas | `GET /api/bd/view/resumo-interessado` |
| vw_bicicletas_mais_escolhidas | Ranking das bicicletas mais escolhidas | `GET /api/bd/view/bicicletas-mais-escolhidas` |

### 3. Dois Triggers

| Trigger | Evento | O que faz |
|---------|--------|-----------|
| trg_marca_bicicleta_indisponivel | AFTER INSERT em escolhas | Marca a bicicleta como indisponível |
| trg_libera_bicicleta | AFTER DELETE em escolhas | Libera a bicicleta novamente |

Para aplicar os triggers no banco atual, chame:
`POST /api/bd/aplicar-triggers`

### 4. Duas Stored Procedures

> **Observação importante:**  
> O SQLite **não possui suporte nativo** a Stored Procedures.  
> Os códigos SQL estão no padrão MySQL (arquivo `04_stored_procedures.sql`).  
> No projeto atual a mesma lógica foi implementada no backend e disponibilizada via API.

| Procedure | Tipo | Objetivo | Rota na API |
|-----------|------|----------|-------------|
| sp_registrar_escolha | Com parâmetros + inserção | Registra escolha validando regra de negócio | `POST /api/bd/procedure/registrar-escolha` |
| sp_relatorio_escolhas_por_quadro | Consulta complexa | Relatório de escolhas agrupadas por quadro | `GET /api/bd/procedure/relatorio-por-quadro` |

---

## Arquivos SQL criados

- `00_aplicar_triggers_sqlite.sql` → Triggers prontos para SQLite
- `01_consultas_complexas.sql` → As 3 consultas
- `02_views.sql` → As 2 views
- `03_triggers.sql` → Documentação dos triggers
- `04_stored_procedures.sql` → As 2 procedures (padrão MySQL)

---

## Como testar

1. Suba a API (`npm run dev`)
2. Aplique os triggers: `POST http://localhost:3000/api/bd/aplicar-triggers`
3. Teste as consultas e views no navegador ou Insomnia
4. Para a procedure de registrar escolha, envie um JSON:
```json
{
  "idInteressado": 1,
  "codigoBicicleta": "BIKE002"
}
```
