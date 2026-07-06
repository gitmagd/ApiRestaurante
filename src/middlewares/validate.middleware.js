'use strict';

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Se coloca después de un arreglo de validadores de express-validator
// en la ruta. Si hay errores de validación, corta el flujo con un 400
// en el formato estándar { success, message, errors }.
function validarCampos(req, res, next) {
  const resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    const errores = resultado.array().map((err) => ({
      campo: err.path,
      mensaje: err.msg,
    }));
    return next(ApiError.badRequest('Error de validación', errores));
  }

  return next();
}

module.exports = validarCampos;
