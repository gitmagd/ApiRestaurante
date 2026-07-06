'use strict';

const reservacionService = require('../services/reservacion.service');
const asyncHandler = require('../utils/asyncHandler');
const { exito } = require('../utils/apiResponse');

// POST /api/reservaciones (cliente autenticado)
const crearReservacion = asyncHandler(async (req, res) => {
  const { mesaId, fecha, hora, numeroPersonas } = req.body;
  const reservacion = await reservacionService.crearReservacion({
    usuarioId: req.usuario.id,
    mesaId: Number(mesaId),
    fecha,
    hora,
    numeroPersonas: Number(numeroPersonas),
  });
  return exito(res, {
    status: 201,
    message: 'Reservación creada exitosamente',
    data: { reservacion },
  });
});

// GET /api/reservaciones/mis (cliente autenticado)
const misReservaciones = asyncHandler(async (req, res) => {
  const reservaciones = await reservacionService.listarMisReservaciones(req.usuario.id);
  return exito(res, { message: 'Reservaciones obtenidas', data: { reservaciones } });
});

// GET /api/reservaciones (admin)
const obtenerReservaciones = asyncHandler(async (req, res) => {
  const { fecha, estado, cliente, mesa } = req.query;
  const reservaciones = await reservacionService.listarTodas({
    fecha,
    estado,
    clienteId: cliente,
    mesaId: mesa,
  });
  return exito(res, { message: 'Reservaciones obtenidas', data: { reservaciones } });
});

// PUT /api/reservaciones/:id/estado (admin)
const actualizarEstado = asyncHandler(async (req, res) => {
  const reservacion = await reservacionService.cambiarEstado(
    Number(req.params.id),
    req.body.estado
  );
  return exito(res, { message: 'Estado actualizado exitosamente', data: { reservacion } });
});

// DELETE /api/reservaciones/:id (cliente: solo las propias; admin: cualquiera)
const cancelarReservacion = asyncHandler(async (req, res) => {
  const reservacion = await reservacionService.cancelarReservacion(
    Number(req.params.id),
    req.usuario
  );
  return exito(res, { message: 'Reservación cancelada exitosamente', data: { reservacion } });
});

module.exports = {
  crearReservacion,
  misReservaciones,
  obtenerReservaciones,
  actualizarEstado,
  cancelarReservacion,
};
