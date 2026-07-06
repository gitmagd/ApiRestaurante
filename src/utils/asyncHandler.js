'use strict';

// Envuelve un controlador async y reenvía cualquier error a next(),
// para que llegue al middleware global de manejo de errores en lugar
// de tumbar el proceso o requerir un try/catch en cada controlador.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
