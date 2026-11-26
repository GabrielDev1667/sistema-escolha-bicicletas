const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados...');

  // 1. Cria um usuário administrador
  const senhaHash = await bcrypt.hash('admin123', 10);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@sistema.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@sistema.com',
      senha: senhaHash
    }
  });
  console.log('Usuário admin criado:', admin.email);

  // 2. Cria bicicletas de exemplo
  const bicicletas = [
    { codigoBicicleta: 'BIKE001', quadroBicicleta: '15', corBicicleta: 'Vermelha' },
    { codigoBicicleta: 'BIKE002', quadroBicicleta: '15', corBicicleta: 'Azul' },
    { codigoBicicleta: 'BIKE003', quadroBicicleta: '17', corBicicleta: 'Preta' },
    { codigoBicicleta: 'BIKE004', quadroBicicleta: '17', corBicicleta: 'Verde' },
    { codigoBicicleta: 'BIKE005', quadroBicicleta: '18', corBicicleta: 'Branca' },
    { codigoBicicleta: 'BIKE006', quadroBicicleta: '18', corBicicleta: 'Amarela' },
    { codigoBicicleta: 'BIKE007', quadroBicicleta: '15', corBicicleta: 'Cinza' },
    { codigoBicicleta: 'BIKE008', quadroBicicleta: '17', corBicicleta: 'Laranja' },
  ];

  for (const bike of bicicletas) {
    await prisma.bicicleta.upsert({
      where: { codigoBicicleta: bike.codigoBicicleta },
      update: {},
      create: bike
    });
  }
  console.log(`${bicicletas.length} bicicletas criadas.`);

  // 3. Cria interessados de exemplo
  const interessados = [
    { nome: 'Ana Silva', fone: '47999990001', email: 'ana@email.com', altura: 1.58 },
    { nome: 'Bruno Costa', fone: '47999990002', email: 'bruno@email.com', altura: 1.70 },
    { nome: 'Carla Mendes', fone: '47999990003', email: 'carla@email.com', altura: 1.82 },
    { nome: 'Diego Oliveira', fone: '47999990004', email: 'diego@email.com', altura: 1.63 },
    { nome: 'Elena Santos', fone: '47999990005', email: 'elena@email.com', altura: 1.74 },
  ];

  for (const pessoa of interessados) {
    await prisma.interessado.upsert({
      where: { email: pessoa.email },
      update: {},
      create: pessoa
    });
  }
  console.log(`${interessados.length} interessados criados.`);

  // 4. Cria algumas escolhas de exemplo
  // Ana (1.58m → quadro 15) escolhe BIKE001
  // Bruno (1.70m → quadro 17) escolhe BIKE003
  // Carla (1.82m → quadro 18) escolhe BIKE005

  const ana = await prisma.interessado.findUnique({ where: { email: 'ana@email.com' } });
  const bruno = await prisma.interessado.findUnique({ where: { email: 'bruno@email.com' } });
  const carla = await prisma.interessado.findUnique({ where: { email: 'carla@email.com' } });

  if (ana && bruno && carla) {
    // Criamos as escolhas uma por uma (SQLite não suporta skipDuplicates no createMany)
    const escolhas = [
      { idInteressado: ana.idInteressado, codigoBicicleta: 'BIKE001' },
      { idInteressado: bruno.idInteressado, codigoBicicleta: 'BIKE003' },
      { idInteressado: carla.idInteressado, codigoBicicleta: 'BIKE005' },
      { idInteressado: bruno.idInteressado, codigoBicicleta: 'BIKE004' }, // Bruno escolheu 2
    ];

    for (const escolha of escolhas) {
      // Verifica se a escolha já existe antes de criar
      const existe = await prisma.escolha.findFirst({
        where: {
          idInteressado: escolha.idInteressado,
          codigoBicicleta: escolha.codigoBicicleta
        }
      });

      if (!existe) {
        await prisma.escolha.create({ data: escolha });
      }
    }
    console.log('Escolhas de exemplo criadas.');
  }

  console.log('Seed finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
