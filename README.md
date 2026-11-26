# Sistema de Escolha de Bicicletas - N3

API REST desenvolvida para as disciplinas de Server-Side e Banco de Dados.

## Tecnologias utilizadas

- Node.js
- Express
- PostgreSQL
- Prisma ORM
- HTML, CSS e JavaScript

## Como executar

1. Instale o Node.js e o PostgreSQL.
2. Crie um banco chamado `sistema_bicicletas`.
3. Restaure o arquivo `database/sistema_bicicletas.sql` no banco.
4. Configure o arquivo `.env` com a conexão do PostgreSQL.
5. Instale as dependências:

```bash
npm install
```

6. Gere o Prisma Client:

```bash
npx prisma generate
```

7. Inicie a aplicação:

```bash
npm run dev
```

Acesse: http://localhost:3000/api

## Banco de dados

O projeto utiliza PostgreSQL.

O backup completo do banco está disponível em:

`database/sistema_bicicletas.sql`

Os scripts SQL relacionados às consultas, views, triggers e procedures estão na pasta `sql/`.

## Login de demonstração

Consulte as credenciais de demonstração fornecidas para a apresentação.

## Projeto acadêmico

Projeto desenvolvido em dupla para avaliação N3.