'use strict';

const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');

// Middleware para rutas que no existen. Se registra después de todas
// las rutas y antes del manejador global de errores.
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    errors: [],
  });
}

// Traduce errores conocidos de Prisma a códigos HTTP entendibles, para
// no filtrar detalles internos de la base de datos al cliente.
// Se identifica por "err.code" (duck-typing) en vez de "instanceof
// Prisma.PrismaClientKnownRequestError" a propósito: instanceof
// requeriría importar el cliente de Prisma generado incluso en rutas
// que nunca tocan la base de datos, acoplando este middleware al
// engine de Prisma sin necesidad.
function mapearErrorPrisma(err) {
  if (!err || typeof err.code !== 'string' || !err.code.startsWith('P')) {
    return null;
  }
  if (err.code === 'P2002') {
    return ApiError.conflict('El registro ya existe (violación de campo único)');
  }
  if (err.code === 'P2025') {
    return ApiError.notFound('El recurso solicitado no existe');
  }
  if (err.code === 'P2003') {
    return ApiError.badRequest('Referencia inválida a un recurso relacionado');
  }
  return null;
}

// Middleware global de manejo de errores. Todo error de la aplicación
// (validaciones, JWT, negocio, Prisma o inesperados) termina aquí y se
// responde SIEMPRE con el mismo formato:
// { success: false, message: string, errors: [] }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const errorPrisma = mapearErrorPrisma(err);
  const finalError = errorPrisma || err;

  const status = finalError.status || finalError.statusCode || 500;
  const message = finalError.message || 'Error interno del servidor';
  const errors = finalError.errors || [];

  if (status >= 500 && env.NODE_ENV !== 'test') {
    console.error('[ERROR]', err);
  }

  res.status(status).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { notFoundHandler, errorHandler };
