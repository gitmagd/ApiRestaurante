'use strict';

// Mock en memoria del cliente de Prisma, usado por los tests para no
// depender de una base de datos real. Cada test resetea el estado
// llamando a __reset() en beforeEach.

let usuarios = [];
let mesas = [];
let reservaciones = [];
let nextIds = { usuario: 1, mesa: 1, reservacion: 1 };

function __reset({ seedUsuarios = [], seedMesas = [], seedReservaciones = [] } = {}) {
  usuarios = [...seedUsuarios];
  mesas = [...seedMesas];
  reservaciones = [...seedReservaciones];
  nextIds = {
    usuario: usuarios.length + 1,
    mesa: mesas.length + 1,
    reservacion: reservaciones.length + 1,
  };
}

const usuario = {
  findUnique: async ({ where, select }) => {
    let encontrado;
    if (where.id !== undefined) encontrado = usuarios.find((u) => u.id === where.id);
    if (where.correo !== undefined) encontrado = usuarios.find((u) => u.correo === where.correo);
    if (!encontrado) return null;
    if (!select) return encontrado;
    const proyectado = {};
    Object.keys(select).forEach((key) => {
      if (select[key]) proyectado[key] = encontrado[key];
    });
    return proyectado;
  },
  create: async ({ data, select }) => {
    const nuevo = {
      id: nextIds.usuario++,
      activo: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };
    usuarios.push(nuevo);
    if (!select) return nuevo;
    const proyectado = {};
    Object.keys(select).forEach((key) => {
      if (select[key]) proyectado[key] = nuevo[key];
    });
    return proyectado;
  },
};

const mesa = {
  findMany: async ({ where } = {}) => {
    return mesas.filter((m) => {
      if (where?.activa !== undefined && m.activa !== where.activa) return false;
      if (where?.capacidad?.gte !== undefined && m.capacidad < where.capacidad.gte) return false;
      return true;
    });
  },
  findUnique: async ({ where }) => {
    if (where.id !== undefined) return mesas.find((m) => m.id === where.id) || null;
    if (where.numero !== undefined) return mesas.find((m) => m.numero === where.numero) || null;
    return null;
  },
  create: async ({ data }) => {
    const nueva = { id: nextIds.mesa++, activa: true, createdAt: new Date(), ...data };
    mesas.push(nueva);
    return nueva;
  },
  update: async ({ where, data }) => {
    const m = mesas.find((x) => x.id === where.id);
    Object.assign(m, data);
    return m;
  },
};

const reservacion = {
  create: async ({ data }) => {
    const nueva = {
      id: nextIds.reservacion++,
      estado: 'pendiente',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...data,
    };
    reservaciones.push(nueva);
    return nueva;
  },
  findFirst: async ({ where }) => {
    return (
      reservaciones.find(
        (r) =>
          r.mesaId === where.mesaId &&
          r.fecha.getTime() === where.fecha.getTime() &&
          r.hora.getTime() === where.hora.getTime() &&
          where.estado.in.includes(r.estado) &&
          (!where.id || r.id !== where.id.not)
      ) || null
    );
  },
  findUnique: async ({ where }) => reservaciones.find((r) => r.id === where.id) || null,
  findMany: async ({ where } = {}) => {
    return reservaciones.filter((r) => {
      if (where?.usuarioId !== undefined && r.usuarioId !== where.usuarioId) return false;
      if (where?.mesaId !== undefined && r.mesaId !== where.mesaId) return false;
      if (where?.estado?.in !== undefined && !where.estado.in.includes(r.estado)) return false;
      return true;
    });
  },
  update: async ({ where, data }) => {
    const r = reservaciones.find((x) => x.id === where.id);
    Object.assign(r, data);
    return r;
  },
};

module.exports = { usuario, mesa, reservacion, __reset };
