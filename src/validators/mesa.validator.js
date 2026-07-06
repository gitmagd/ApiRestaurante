'use strict';

const { body, param, query } = require('express-validator');

const idParamValidator = [param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo')];

const crearMesaValidator = [
  body('numero').isInt({ min: 1 }).withMessage('El número de mesa debe ser un entero positivo'),
  body('capacidad').isInt({ min: 1 }).withMessage('La capacidad debe ser un entero positivo'),
  body('ubicacion').optional().isString().isLength({ max: 100 }).withMessage('La ubicación no puede exceder 100 caracteres'),
];

const actualizarMesaValidator = [
  ...idParamValidator,
  body('numero').optional().isInt({ min: 1 }).withMessage('El número de mesa debe ser un entero positivo'),
  body('capacidad').optional().isInt({ min: 1 }).withMessage('La capacidad debe ser un entero positivo'),
  body('ubicacion').optional().isString().isLength({ max: 100 }).withMessage('La ubicación no puede exceder 100 caracteres'),
];

const listarMesasValidator = [
  query('capacidad').optional().isInt({ min: 1 }).withMessage('La capacidad debe ser un entero positivo'),
  query('disponibilidad')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2},\d{2}:\d{2}$/)
    .withMessage('El formato debe ser fecha,hora -> 2026-07-10,20:00'),
];

module.exports = {
  idParamValidator,
  crearMesaValidator,
  actualizarMesaValidator,
  listarMesasValidator,
};
