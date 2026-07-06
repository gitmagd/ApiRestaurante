'use strict';

const { PrismaClient } = require('@prisma/client');
const { env } = require('../config/env');

// Un único PrismaClient para toda la aplicación (patrón singleton).
// Crear una instancia por request agota las conexiones de la base de datos.
const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;
