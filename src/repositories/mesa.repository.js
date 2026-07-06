'use strict';

const prisma = require('../database/prisma.client');

function listar({ capacidadMin } = {}) {
  return prisma.mesa.findMany({
    where: {
      activa: true,
      ...(capacidadMin ? { capacidad: { gte: Number(capacidadMin) } } : {}),
    },
    orderBy: { numero: 'asc' },
  });
}

function buscarPorId(id) {
  return prisma.mesa.findUnique({ where: { id } });
}

function buscarPorNumero(numero) {
  return prisma.mesa.findUnique({ where: { numero } });
}

function crear({ numero, capacidad, ubicacion }) {
  return prisma.mesa.create({ data: { numero, capacidad, ubicacion } });
}

function actualizar(id, data) {
  return prisma.mesa.update({ where: { id }, data });
}

// Soft delete: nunca se borra físicamente la mesa (podría tener
// reservaciones históricas asociadas), solo se marca como inactiva.
function desactivar(id) {
  return prisma.mesa.update({ where: { id }, data: { activa: false } });
}

// Reservaciones activas (no canceladas) de una mesa en una fecha dada,
// usado para calcular disponibilidad real por horario.
function reservacionesActivasEnFecha(mesaId, fecha) {
  return prisma.reservacion.findMany({
    where: {
      mesaId,
      fecha,
      estado: { in: ['pendiente', 'confirmada'] },
    },
    select: { hora: true },
  });
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorNumero,
  crear,
  actualizar,
  desactivar,
  reservacionesActivasEnFecha,
};
