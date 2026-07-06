'use strict';

const mesaRepository = require('../repositories/mesa.repository');
const ApiError = require('../utils/ApiError');

// Filtro "disponibilidad=fecha,hora" (ej: 2026-07-10,20:00): si viene,
// se excluyen las mesas que ya tengan una reservación activa en ese
// horario exacto. Es un filtro best-effort en memoria porque el cálculo
// de choque de horario vive en reservacion.repository (fuente única
// de verdad de esa regla).
async function listarMesas({ capacidad, disponibilidad } = {}) {
  const mesas = await mesaRepository.listar({ capacidadMin: capacidad });

  if (!disponibilidad) {
    return mesas;
  }

  const [fechaStr, horaStr] = disponibilidad.split(',');
  if (!fechaStr || !horaStr) {
    throw ApiError.badRequest(
      'El filtro "disponibilidad" debe tener el formato fecha,hora (ej: 2026-07-10,20:00)'
    );
  }

  const fecha = new Date(fechaStr);
  const disponibles = [];

  for (const mesa of mesas) {
    const reservas = await mesaRepository.reservacionesActivasEnFecha(mesa.id, fecha);
    const ocupada = reservas.some((r) => {
      const horaReserva = r.hora.toISOString().substring(11, 16);
      return horaReserva === horaStr;
    });
    if (!ocupada) {
      disponibles.push(mesa);
    }
  }

  return disponibles;
}

async function obtenerMesaPorId(id) {
  const mesa = await mesaRepository.buscarPorId(id);
  if (!mesa) {
    throw ApiError.notFound('Mesa no encontrada');
  }
  return mesa;
}

async function crearMesa({ numero, capacidad, ubicacion }) {
  const existente = await mesaRepository.buscarPorNumero(numero);
  if (existente) {
    throw ApiError.conflict(`Ya existe una mesa con el número ${numero}`);
  }
  return mesaRepository.crear({ numero, capacidad, ubicacion });
}

async function actualizarMesa(id, data) {
  await obtenerMesaPorId(id); // valida existencia (lanza 404 si no existe)

  if (data.numero) {
    const otraMesa = await mesaRepository.buscarPorNumero(data.numero);
    if (otraMesa && otraMesa.id !== id) {
      throw ApiError.conflict(`Ya existe otra mesa con el número ${data.numero}`);
    }
  }

  return mesaRepository.actualizar(id, data);
}

async function desactivarMesa(id) {
  await obtenerMesaPorId(id);
  await mesaRepository.desactivar(id);
}

module.exports = {
  listarMesas,
  obtenerMesaPorId,
  crearMesa,
  actualizarMesa,
  desactivarMesa,
};
