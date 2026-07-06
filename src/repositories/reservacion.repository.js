'use strict';

const prisma = require('../database/prisma.client');

const INCLUDE_RELACIONES = {
  usuario: { select: { id: true, nombre: true, correo: true } },
  mesa: { select: { id: true, numero: true, capacidad: true, ubicacion: true } },
};

function crear({ usuarioId, mesaId, fecha, hora, numeroPersonas }) {
  return prisma.reservacion.create({
    data: { usuarioId, mesaId, fecha, hora, numeroPersonas },
    include: INCLUDE_RELACIONES,
  });
}

function buscarPorId(id) {
  return prisma.reservacion.findUnique({
    where: { id },
    include: INCLUDE_RELACIONES,
  });
}

// Busca si ya existe una reservación activa (pendiente/confirmada)
// para la misma mesa, fecha y hora. Las canceladas no cuentan,
// una finalizada tampoco debería volver a chocar en el futuro.
function buscarChoqueHorario({ mesaId, fecha, hora, excluirId } = {}) {
  return prisma.reservacion.findFirst({
    where: {
      mesaId,
      fecha,
      hora,
      estado: { in: ['pendiente', 'confirmada'] },
      ...(excluirId ? { id: { not: excluirId } } : {}),
    },
  });
}

function listarPorUsuario(usuarioId) {
  return prisma.reservacion.findMany({
    where: { usuarioId },
    include: INCLUDE_RELACIONES,
    orderBy: [{ fecha: 'desc' }, { hora: 'desc' }],
  });
}

// Listado administrativo con filtros opcionales por fecha, estado,
// cliente (nombre/correo parcial) y número de mesa.
function listarConFiltros({ fecha, estado, clienteId, mesaId } = {}) {
  return prisma.reservacion.findMany({
    where: {
      ...(fecha ? { fecha: new Date(fecha) } : {}),
      ...(estado ? { estado } : {}),
      ...(clienteId ? { usuarioId: Number(clienteId) } : {}),
      ...(mesaId ? { mesaId: Number(mesaId) } : {}),
    },
    include: INCLUDE_RELACIONES,
    orderBy: [{ fecha: 'desc' }, { hora: 'desc' }],
  });
}

function actualizarEstado(id, estado) {
  return prisma.reservacion.update({
    where: { id },
    data: { estado },
    include: INCLUDE_RELACIONES,
  });
}

module.exports = {
  crear,
  buscarPorId,
  buscarChoqueHorario,
  listarPorUsuario,
  listarConFiltros,
  actualizarEstado,
};
