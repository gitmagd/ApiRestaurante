'use strict';

const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { exito } = require('../utils/apiResponse');

// POST /api/auth/register
const registro = asyncHandler(async (req, res) => {
  const { nombre, correo, password } = req.body;
  const usuario = await authService.registrar({ nombre, correo, password });
  return exito(res, {
    status: 201,
    message: 'Usuario registrado exitosamente',
    data: { usuario },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { correo, password } = req.body;
  const { token, usuario } = await authService.login({ correo, password });
  return exito(res, {
    status: 200,
    message: 'Login exitoso',
    data: { token, usuario },
  });
});

// GET /api/auth/perfil
const perfil = asyncHandler(async (req, res) => {
  const usuario = await authService.obtenerPerfil(req.usuario.id);
  return exito(res, { message: 'Perfil obtenido', data: { usuario } });
});

module.exports = { registro, login, perfil };
