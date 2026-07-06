'use strict';

const express = require('express');
const router = express.Router();

const { registro, login, perfil } = require('../controllers/auth.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');
const validarCampos = require('../middlewares/validate.middleware');
const { registroValidator, loginValidator } = require('../validators/auth.validator');

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar un nuevo cliente
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, correo, password]
 *             properties:
 *               nombre: { type: string, example: "Ana García" }
 *               correo: { type: string, example: "ana@email.com" }
 *               password: { type: string, example: "123456" }
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: El correo ya está registrado
 */
router.post('/register', registroValidator, validarCampos, registro);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Iniciar sesión y obtener un JWT
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [correo, password]
 *             properties:
 *               correo: { type: string, example: "ana@email.com" }
 *               password: { type: string, example: "123456" }
 *     responses:
 *       200:
 *         description: Login exitoso, retorna el token JWT
 *       401:
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post('/login', loginValidator, validarCampos, login);

/**
 * @openapi
 * /auth/perfil:
 *   get:
 *     tags: [Auth]
 *     summary: Obtener el perfil del usuario autenticado
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *       401:
 *         description: Token no proporcionado, inválido o expirado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/perfil', authenticateJWT, perfil);

module.exports = router;
