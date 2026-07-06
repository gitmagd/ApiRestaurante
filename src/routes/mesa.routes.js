'use strict';

const express = require('express');
const router = express.Router();

const {
  obtenerMesas,
  obtenerMesaById,
  crearMesa,
  actualizarMesa,
  desactivarMesa,
} = require('../controllers/mesa.controller');
const { authenticateJWT, requireRole } = require('../middlewares/auth.middleware');
const validarCampos = require('../middlewares/validate.middleware');
const {
  idParamValidator,
  crearMesaValidator,
  actualizarMesaValidator,
  listarMesasValidator,
} = require('../validators/mesa.validator');

/**
 * @openapi
 * /mesas:
 *   get:
 *     tags: [Mesas]
 *     summary: Listar mesas activas (público)
 *     security: []
 *     parameters:
 *       - in: query
 *         name: capacidad
 *         schema: { type: integer }
 *         description: Filtra mesas con capacidad mayor o igual a este valor
 *       - in: query
 *         name: disponibilidad
 *         schema: { type: string, example: "2026-07-10,20:00" }
 *         description: Filtra mesas libres en esa fecha y hora (formato fecha,hora)
 *     responses:
 *       200:
 *         description: Lista de mesas
 */
router.get('/', listarMesasValidator, validarCampos, obtenerMesas);

/**
 * @openapi
 * /mesas/{id}:
 *   get:
 *     tags: [Mesas]
 *     summary: Obtener una mesa por id (público)
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Mesa encontrada
 *       404:
 *         description: Mesa no encontrada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/:id', idParamValidator, validarCampos, obtenerMesaById);

/**
 * @openapi
 * /mesas:
 *   post:
 *     tags: [Mesas]
 *     summary: Crear una mesa (solo administrador)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [numero, capacidad]
 *             properties:
 *               numero: { type: integer, example: 5 }
 *               capacidad: { type: integer, example: 4 }
 *               ubicacion: { type: string, example: "Terraza" }
 *     responses:
 *       201:
 *         description: Mesa creada
 *       403:
 *         description: Acceso denegado, se requiere rol admin
 *       409:
 *         description: Ya existe una mesa con ese número
 */
router.post('/', authenticateJWT, requireRole('admin'), crearMesaValidator, validarCampos, crearMesa);

/**
 * @openapi
 * /mesas/{id}:
 *   put:
 *     tags: [Mesas]
 *     summary: Actualizar una mesa (solo administrador)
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
 *             properties:
 *               numero: { type: integer }
 *               capacidad: { type: integer }
 *               ubicacion: { type: string }
 *     responses:
 *       200:
 *         description: Mesa actualizada
 *       404:
 *         description: Mesa no encontrada
 */
router.put(
  '/:id',
  authenticateJWT,
  requireRole('admin'),
  actualizarMesaValidator,
  validarCampos,
  actualizarMesa
);

/**
 * @openapi
 * /mesas/{id}:
 *   delete:
 *     tags: [Mesas]
 *     summary: Desactivar una mesa - soft delete (solo administrador)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Mesa desactivada correctamente
 *       404:
 *         description: Mesa no encontrada
 */
router.delete(
  '/:id',
  authenticateJWT,
  requireRole('admin'),
  idParamValidator,
  validarCampos,
  desactivarMesa
);

module.exports = router;
