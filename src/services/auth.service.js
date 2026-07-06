'use strict';

const bcrypt = require('bcryptjs');
const usuarioRepository = require('../repositories/usuario.repository');
const { generarToken } = require('../utils/jwt.util');
const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');

// El registro público SIEMPRE crea un usuario con rol "cliente".
// No se acepta "rol" desde el body para evitar que cualquiera se
// autoasigne el rol "admin" (escalamiento de privilegios).
async function registrar({ nombre, correo, password }) {
  const existente = await usuarioRepository.buscarPorCorreo(correo);
  if (existente) {
    throw ApiError.conflict('El correo ya está registrado');
  }

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

  const usuario = await usuarioRepository.crear({
    nombre,
    correo,
    password: passwordHash,
    rol: 'cliente',
  });

  return usuario;
}

async function login({ correo, password }) {
  const usuario = await usuarioRepository.buscarPorCorreo(correo);

  // Mensaje genérico a propósito: no revelar si el correo existe o no.
  if (!usuario || !usuario.activo) {
    throw ApiError.unauthorized('Credenciales inválidas');
  }

  const passwordValida = await bcrypt.compare(password, usuario.password);
  if (!passwordValida) {
    throw ApiError.unauthorized('Credenciales inválidas');
  }

  const token = generarToken(usuario);

  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    },
  };
}

async function obtenerPerfil(usuarioId) {
  const usuario = await usuarioRepository.buscarPorIdPublico(usuarioId);
  if (!usuario) {
    throw ApiError.notFound('Usuario no encontrado');
  }
  return usuario;
}

module.exports = { registrar, login, obtenerPerfil };
