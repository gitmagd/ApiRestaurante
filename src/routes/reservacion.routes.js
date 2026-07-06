'use strict';

const express = require('express');
const router = express.Router();

const {
  crearReservacion,
  misReservaciones,
  obtenerReservaciones,
  actualizarEstado,
  cancelarReservacion,
} = require('../controllers/reservacion.controller');
const { authenticateJWT, requireRole } = require('../middlewares/auth.middleware');
const validarCampos = require('../middlewares/validate.middleware');
const {
  idParamValidator,
  crearReservacionValidator,
  actualizarEstadoValidator,
  listarReservacionesValidator,
} = require('../validators/reservacion.validator');

/**
 * @openapi
 * /reservaciones:
 *   post:
 *     tags: [Reservaciones]
 *     summary: Crear una reservación (cliente autenticado)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [mesaId, fecha, hora, numeroPersonas]
 *             properties:
 *               mesaId: { type: integer, example: 2 }
 *               fecha: { type: string, example: "2026-07-10" }
 *               hora: { type: string, example: "20:00" }
 *               numeroPersonas: { type: integer, example: 4 }
 *     responses:
 *       201:
 *         description: Reservación creada
 *       409:
 *         description: Ya existe una reservación para esa mesa, fecha y hora
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post(
  '/',
  authenticateJWT,
  requireRole('cliente', 'admin'),
  crearReservacionValidator,
  validarCampos,
  crearReservacion
);

/**
 * @openapi
 * /reservaciones/mis:
 *   get:
 *     tags: [Reservaciones]
 *     summary: Listar las reservaciones del cliente autenticado
 *     responses:
 *       200:
 *         description: Lista de reservaciones del usuario
 */
router.get('/mis', authenticateJWT, misReservaciones);

/**
 * @openapi
 * /reservaciones:
 *   get:
 *     tags: [Reservaciones]
 *     summary: Listar todas las reservaciones (solo administrador)
 *     parameters:
 *       - in: query
 *         name: fecha
 *         schema: { type: string, example: "2026-07-10" }
 *       - in: query
 *         name: estado
 *         schema: { type: string, enum: [pendiente, confirmada, cancelada, finalizada] }
 *       - in: query
 *         name: cliente
 *         schema: { type: integer }
 *         description: id del cliente
 *       - in: query
 *         name: mesa
 *         schema: { type: integer }
 *         description: id de la mesa
 *     responses:
 *       200:
 *         description: Lista de reservaciones
 */
router.get(
  '/',
  authenticateJWT,
  requireRole('admin'),
  listarReservacionesValidator,
  validarCampos,
  obtenerReservaciones
);

/**
 * @openapi
 * /reservaciones/{id}/estado:
 *   put:
 *     tags: [Reservaciones]
 *     summary: Cambiar el estado de una reservación (solo administrador)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estado]
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [pendiente, confirmada, cancelada, finalizada]
 *     responses:
 *       200:
 *         description: Estado actualizado
 *       404:
 *         description: Reservación no encontrada
 */
router.put(
  '/:id/estado',
  authenticateJWT,
  requireRole('admin'),
  actualizarEstadoValidator,
  validarCampos,
  actualizarEstado
);

/**
 * @openapi
 * /reservaciones/{id}:
 *   delete:
 *     tags: [Reservaciones]
 *     summary: Cancelar una reservación (cliente solo las propias; admin cualquiera)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Reservación cancelada
 *       403:
 *         description: Solo puedes cancelar tus propias reservaciones
 *       404:
 *         description: Reservación no encontrada
 */
router.delete('/:id', authenticateJWT, idParamValidator, validarCampos, cancelarReservacion);

module.exports = router;
