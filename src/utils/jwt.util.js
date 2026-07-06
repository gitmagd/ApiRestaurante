'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

// Genera un JWT firmado con el id, correo y rol del usuario.
// El payload se mantiene mínimo a propósito: nunca incluir password
// ni datos sensibles dentro del token.
function generarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

// Verifica el token y devuelve el payload decodificado.
// Lanza jwt.TokenExpiredError o jwt.JsonWebTokenError si es inválido,
// que son capturados por el middleware de autenticación.
function verificarToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

module.exports = { generarToken, verificarToken };
