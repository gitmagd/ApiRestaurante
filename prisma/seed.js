'use strict';

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

async function main() {
  console.log('Iniciando seed...');

  const passwordHash = await bcrypt.hash('123456', SALT_ROUNDS);

  const admin = await prisma.usuario.upsert({
    where: { correo: 'carlos@email.com' },
    update: {},
    create: {
      nombre: 'Carlos Mendoza',
      correo: 'carlos@email.com',
      password: passwordHash,
      rol: 'admin',
    },
  });

  const ana = await prisma.usuario.upsert({
    where: { correo: 'ana@email.com' },
    update: {},
    create: {
      nombre: 'Ana García',
      correo: 'ana@email.com',
      password: passwordHash,
      rol: 'cliente',
    },
  });

  const luis = await prisma.usuario.upsert({
    where: { correo: 'luis@email.com' },
    update: {},
    create: {
      nombre: 'Luis Pérez',
      correo: 'luis@email.com',
      password: passwordHash,
      rol: 'cliente',
    },
  });

  const mesa1 = await prisma.mesa.upsert({
    where: { numero: 1 },
    update: {},
    create: { numero: 1, capacidad: 2, ubicacion: 'Terraza' },
  });

  const mesa2 = await prisma.mesa.upsert({
    where: { numero: 2 },
    update: {},
    create: { numero: 2, capacidad: 4, ubicacion: 'Salón principal' },
  });

  const mesa3 = await prisma.mesa.upsert({
    where: { numero: 3 },
    update: {},
    create: { numero: 3, capacidad: 6, ubicacion: 'Salón principal' },
  });

  await prisma.reservacion.createMany({
    data: [
      {
        fecha: new Date('2026-07-10'),
        hora: new Date('1970-01-01T12:00:00Z'),
        numeroPersonas: 2,
        estado: 'confirmada',
        usuarioId: ana.id,
        mesaId: mesa1.id,
      },
      {
        fecha: new Date('2026-07-10'),
        hora: new Date('1970-01-01T14:00:00Z'),
        numeroPersonas: 4,
        estado: 'pendiente',
        usuarioId: luis.id,
        mesaId: mesa2.id,
      },
      {
        fecha: new Date('2026-07-11'),
        hora: new Date('1970-01-01T19:00:00Z'),
        numeroPersonas: 5,
        estado: 'pendiente',
        usuarioId: ana.id,
        mesaId: mesa3.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completado:');
  console.log(`  Usuarios: admin=${admin.correo}, cliente1=${ana.correo}, cliente2=${luis.correo}`);
  console.log('  Password de prueba para todos: 123456');
  console.log(`  Mesas: ${mesa1.numero}, ${mesa2.numero}, ${mesa3.numero}`);
}

main()
  .catch((error) => {
    console.error('Error ejecutando el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
