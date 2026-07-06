'use strict';

const reservacionRepository = require('../repositories/reservacion.repository');
const mesaRepository = require('../repositories/mesa.repository');
const ApiError = require('../utils/ApiError');

// Convierte "20:00" a un Date con fecha fija (1970-01-01), que es como
// Prisma/PostgreSQL representan la columna @db.Time internamente.
function horaStringADate(horaStr) {
  return new Date(`1970-01-01T${horaStr}:00.000Z`);
}

async function crearReservacion({ usuarioId, mesaId, fecha, hora, numeroPersonas }) {
  const mesa = await mesaRepository.buscarPorId(mesaId);
  if (!mesa || !mesa.activa) {
    throw ApiError.notFound('Mesa no encontrada o inactiva');
  }

  if (numeroPersonas > mesa.capacidad) {
    throw ApiError.badRequest(
      `La mesa ${mesa.numero} tiene capacidad para ${mesa.capacidad} personas`
    );
  }

  const fechaDate = new Date(fecha);
  const horaDate = horaStringADate(hora);

  const choque = await reservacionRepository.buscarChoqueHorario({
    mesaId,
    fecha: fechaDate,
    hora: horaDate,
  });

  if (choque) {
    throw ApiError.conflict(
      'Ya existe una reservación activa para esa mesa, fecha y hora'
    );
  }

  return reservacionRepository.crear({
    usuarioId,
    mesaId,
    fecha: fechaDate,
    hora: horaDate,
    numeroPersonas,
  });
}

function listarMisReservaciones(usuarioId) {
  return reservacionRepository.listarPorUsuario(usuarioId);
}

function listarTodas(filtros) {
  return reservacionRepository.listarConFiltros(filtros);
}

async function cambiarEstado(id, nuevoEstado) {
  const reservacion = await reservacionRepository.buscarPorId(id);
  if (!reservacion) {
    throw ApiError.notFound('Reservación no encontrada');
  }

  if (reservacion.estado === 'cancelada' || reservacion.estado === 'finalizada') {
    throw ApiError.conflict(
      `No se puede modificar una reservación en estado "${reservacion.estado}"`
    );
  }

  return reservacionRepository.actualizarEstado(id, nuevoEstado);
}

// Un cliente solo puede cancelar SUS PROPIAS reservaciones.
// Un administrador puede cancelar cualquiera.
async function cancelarReservacion(id, usuarioSolicitante) {
  const reservacion = await reservacionRepository.buscarPorId(id);
  if (!reservacion) {
    throw ApiError.notFound('Reservación no encontrada');
  }

  const esPropietario = reservacion.usuarioId === usuarioSolicitante.id;
  const esAdmin = usuarioSolicitante.rol === 'admin';

  if (!esPropietario && !esAdmin) {
    throw ApiError.forbidden('Solo puedes cancelar tus propias reservaciones');
  }

  if (reservacion.estado === 'cancelada' || reservacion.estado === 'finalizada') {
    throw ApiError.conflict(
      `La reservación ya está en estado "${reservacion.estado}" y no se puede cancelar`
    );
  }

  return reservacionRepository.actualizarEstado(id, 'cancelada');
}

module.exports = {
  crearReservacion,
  listarMisReservaciones,
  listarTodas,
  cambiarEstado,
  cancelarReservacion,
};
