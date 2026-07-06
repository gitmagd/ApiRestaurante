'use strict';

const swaggerJSDoc = require('swagger-jsdoc');
const path = require('path');
const { env } = require('./env');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'API Restaurante',
      version: '1.0.0',
      description:
        'API REST para la gestión de un restaurante: autenticación con JWT, ' +
        'roles (cliente/admin), gestión de mesas y reservaciones con ' +
        'validación de disponibilidad.',
      contact: { name: 'Equipo Backend' },
    },
    servers: [
      { url: `http://localhost:${env.PORT}/api`, description: 'Servidor local' },
      { url: '/api', description: 'Servidor actual (relativo)' },
    ],
    tags: [
      { name: 'Auth', description: 'Registro, login y perfil' },
      { name: 'Mesas', description: 'Gestión de mesas del restaurante' },
      { name: 'Reservaciones', description: 'Gestión de reservaciones' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error de validación' },
            errors: {
              type: 'array',
              items: { type: 'object' },
            },
          },
        },
        Usuario: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            nombre: { type: 'string', example: 'Ana García' },
            correo: { type: 'string', example: 'ana@email.com' },
            rol: { type: 'string', enum: ['cliente', 'admin'], example: 'cliente' },
            activo: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Mesa: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            numero: { type: 'integer', example: 4 },
            capacidad: { type: 'integer', example: 4 },
            ubicacion: { type: 'string', nullable: true, example: 'Terraza' },
            activa: { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Reservacion: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 10 },
            fecha: { type: 'string', format: 'date', example: '2026-07-10' },
            hora: { type: 'string', example: '20:00:00' },
            numeroPersonas: { type: 'integer', example: 4 },
            estado: {
              type: 'string',
              enum: ['pendiente', 'confirmada', 'cancelada', 'finalizada'],
              example: 'pendiente',
            },
            usuarioId: { type: 'integer', example: 2 },
            mesaId: { type: 'integer', example: 3 },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [path.join(__dirname, '../routes/*.js')],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
