'use strict';

const prisma = require('../database/prisma.client');

const SELECT_PUBLICO = {
  id: true,
  nombre: true,
  correo: true,
  rol: true,
  activo: true,
  createdAt: true,
  updatedAt: true,
};

function buscarPorCorreo(correo) {
  return prisma.usuario.findUnique({ where: { correo } });
}

function buscarPorId(id) {
  return prisma.usuario.findUnique({ where: { id } });
}

function buscarPorIdPublico(id) {
  return prisma.usuario.findUnique({ where: { id }, select: SELECT_PUBLICO });
}

function crear({ nombre, correo, password, rol }) {
  return prisma.usuario.create({
    data: { nombre, correo, password, rol },
    select: SELECT_PUBLICO,
  });
}

module.exports = {
  buscarPorCorreo,
  buscarPorId,
  buscarPorIdPublico,
  crear,
};
