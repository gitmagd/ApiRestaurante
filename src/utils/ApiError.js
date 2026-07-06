'use strict';

// Error "de negocio" con código HTTP explícito. Los servicios lanzan
// instancias de esta clase (en vez de Error genérico) para que el
// middleware global de errores sepa qué status y mensaje devolver,
// sin que los controladores tengan que hacer try/catch con lógica repetida.
class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.name = 'ApiError';
  }

  static badRequest(message, errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'No autenticado') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Acceso denegado') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Recurso no encontrado') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Conflicto con el estado actual del recurso') {
    return new ApiError(409, message);
  }
}

module.exports = ApiError;
