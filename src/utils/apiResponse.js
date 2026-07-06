'use strict';

// Formato estándar de respuesta exitosa, usado por todos los controladores
// para que el cliente de la API siempre reciba la misma forma de objeto.
function exito(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

// Formato estándar de error, consumido también por el middleware global
// de manejo de errores (src/middlewares/error.middleware.js).
function error(res, { status = 500, message = 'Error interno', errors = [] } = {}) {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { exito, error };
