'use strict';

const { body } = require('express-validator');

const registroValidator = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('correo').trim().notEmpty().withMessage('El correo es obligatorio').isEmail().withMessage('El correo no es válido'),
  body('password')
    .notEmpty()
    .withMessage('El password es obligatorio')
    .isLength({ min: 6 })
    .withMessage('El password debe tener al menos 6 caracteres'),
];

const loginValidator = [
  body('correo').trim().notEmpty().withMessage('El correo es obligatorio').isEmail().withMessage('El correo no es válido'),
  body('password').notEmpty().withMessage('El password es obligatorio'),
];

module.exports = { registroValidator, loginValidator };
