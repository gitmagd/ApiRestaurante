'use strict';

const { body, param, query } = require('express-validator');

const ESTADOS_VALIDOS = ['pendiente', 'confirmada', 'cancelada', 'finalizada'];

const idParamValidator = [param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo')];

const crearReservacionValidator = [
  body('mesaId').isInt({ min: 1 }).withMessage('mesaId debe ser un entero positivo'),
  body('fecha')
    .notEmpty()
    .withMessage('La fecha es obligatoria')
    .isISO8601()
    .withMessage('La fecha debe tener formato YYYY-MM-DD')
    .custom((value) => new Date(value) >= new Date(new Date().toDateString()))
    .withMessage('La fecha no puede ser en el pasado'),
  body('hora')
    .notEmpty()
    .withMessage('La hora es obligatoria')
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('La hora debe tener formato HH:mm (24h)'),
  body('numeroPersonas').isInt({ min: 1 }).withMessage('numeroPersonas debe ser un entero positivo'),
];

const actualizarEstadoValidator = [
  ...idParamValidator,
  body('estado')
    .notEmpty()
    .withMessage('El estado es obligatorio')
    .isIn(ESTADOS_VALIDOS)
    .withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`),
];

const listarReservacionesValidator = [
  query('fecha').optional().isISO8601().withMessage('La fecha debe tener formato YYYY-MM-DD'),
  query('estado').optional().isIn(ESTADOS_VALIDOS).withMessage(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}`),
  query('cliente').optional().isInt({ min: 1 }).withMessage('cliente debe ser un id entero'),
  query('mesa').optional().isInt({ min: 1 }).withMessage('mesa debe ser un id entero'),
];

module.exports = {
  idParamValidator,
  crearReservacionValidator,
  actualizarEstadoValidator,
  listarReservacionesValidator,
};
