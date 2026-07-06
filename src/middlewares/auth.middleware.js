'use strict';

const jwt = require('jsonwebtoken');
const { verificarToken } = require('../utils/jwt.util');
const ApiError = require('../utils/ApiError');

// Verifica que la petición incluya un JWT válido en el header Authorization.
// Casos cubiertos explícitamente (ver prompt): token inexistente (401),
// token inválido (401) y token expirado (401 con mensaje específico).
function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('Token no proporcionado. Usa el header Authorization: Bearer <token>'));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(ApiError.unauthorized('Token no proporcionado'));
  }

  try {
    const payload = verificarToken(token);
    req.usuario = payload; // { id, correo, rol }
    return next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(ApiError.unauthorized('El token ha expirado, inicia sesión nuevamente'));
    }
    return next(ApiError.unauthorized('Token inválido'));
  }
}

// Middleware factory: requireRole('admin'), requireRole('cliente'),
// o requireRole('admin', 'cliente') si una ruta acepta varios roles.
function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(ApiError.unauthorized());
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return next(
        ApiError.forbidden(`Acceso denegado. Se requiere rol: ${rolesPermitidos.join(' o ')}`)
      );
    }

    return next();
  };
}

module.exports = { authenticateJWT, requireRole };
