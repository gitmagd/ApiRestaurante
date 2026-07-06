'use strict';

require('dotenv').config();

// Centraliza el acceso a las variables de entorno para no usar
// process.env disperso por todo el proyecto y para poder validar
// que las variables obligatorias existan al arrancar la aplicación.
const env = {
  PORT: Number(process.env.PORT) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '2h',
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  CORS_ORIGIN: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : true,
};

const REQUIRED_VARS = ['DATABASE_URL', 'JWT_SECRET'];

function validarVariablesObligatorias() {
  const faltantes = REQUIRED_VARS.filter((key) => !env[key]);
  if (faltantes.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias: ${faltantes.join(', ')}. Revisa tu archivo .env`
    );
  }
}

module.exports = { env, validarVariablesObligatorias };
