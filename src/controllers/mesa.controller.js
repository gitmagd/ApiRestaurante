'use strict';

const mesaService = require('../services/mesa.service');
const asyncHandler = require('../utils/asyncHandler');
const { exito } = require('../utils/apiResponse');

// GET /api/mesas?capacidad=4&disponibilidad=2026-07-10,20:00
const obtenerMesas = asyncHandler(async (req, res) => {
  const { capacidad, disponibilidad } = req.query;
  const mesas = await mesaService.listarMesas({ capacidad, disponibilidad });
  return exito(res, { message: 'Mesas obtenidas', data: { mesas } });
});

// GET /api/mesas/:id
const obtenerMesaById = asyncHandler(async (req, res) => {
  const mesa = await mesaService.obtenerMesaPorId(Number(req.params.id));
  return exito(res, { message: 'Mesa obtenida', data: { mesa } });
});

// POST /api/mesas (admin)
const crearMesa = asyncHandler(async (req, res) => {
  const { numero, capacidad, ubicacion } = req.body;
  const mesa = await mesaService.crearMesa({ numero, capacidad, ubicacion });
  return exito(res, { status: 201, message: 'Mesa registrada correctamente', data: { mesa } });
});

// PUT /api/mesas/:id (admin)
const actualizarMesa = asyncHandler(async (req, res) => {
  const mesa = await mesaService.actualizarMesa(Number(req.params.id), req.body);
  return exito(res, { message: 'Mesa actualizada exitosamente', data: { mesa } });
});

// DELETE /api/mesas/:id (admin) -> soft delete
const desactivarMesa = asyncHandler(async (req, res) => {
  await mesaService.desactivarMesa(Number(req.params.id));
  return exito(res, { message: 'Mesa desactivada correctamente' });
});

module.exports = {
  obtenerMesas,
  obtenerMesaById,
  crearMesa,
  actualizarMesa,
  desactivarMesa,
};
