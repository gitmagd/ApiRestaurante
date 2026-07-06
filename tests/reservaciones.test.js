'use strict';

jest.mock('../src/database/prisma.client', () => require('./__mocks__/prisma.client'));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const prismaMock = require('./__mocks__/prisma.client');
const { env } = require('../src/config/env');

let app;

beforeAll(() => {
  app = require('../src/app');
});

function tokenPara({ id, correo, rol }) {
  return jwt.sign({ id, correo, rol }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

const MESA_1 = { id: 1, numero: 1, capacidad: 4, ubicacion: 'Terraza', activa: true, createdAt: new Date() };
const CLIENTE_1 = { id: 1, correo: 'ana@email.com', rol: 'cliente' };
const CLIENTE_2 = { id: 2, correo: 'luis@email.com', rol: 'cliente' };
const ADMIN = { id: 3, correo: 'admin@email.com', rol: 'admin' };

beforeEach(() => {
  prismaMock.__reset({ seedMesas: [MESA_1] });
});

describe('POST /api/reservaciones', () => {
  it('crea una reservación válida', async () => {
    const res = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    expect(res.status).toBe(201);
    expect(res.body.data.reservacion.estado).toBe('pendiente');
  });

  it('rechaza reservar la misma mesa, fecha y hora dos veces (409 - doble reservación)', async () => {
    await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_2)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 3 });

    expect(res.status).toBe(409);
  });

  it('rechaza numeroPersonas mayor a la capacidad de la mesa (400)', async () => {
    const res = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 99 });

    expect(res.status).toBe(400);
  });

  it('rechaza fechas en el pasado (400)', async () => {
    const res = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2020-01-01', hora: '20:00', numeroPersonas: 2 });

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/reservaciones/:id (cancelar - solo propias)', () => {
  it('un cliente puede cancelar su propia reservación', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .delete(`/api/reservaciones/${creada.body.data.reservacion.id}`)
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`);

    expect(res.status).toBe(200);
    expect(res.body.data.reservacion.estado).toBe('cancelada');
  });

  it('un cliente NO puede cancelar la reservación de otro cliente (403)', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .delete(`/api/reservaciones/${creada.body.data.reservacion.id}`)
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_2)}`);

    expect(res.status).toBe(403);
  });

  it('un admin puede cancelar la reservación de cualquier cliente', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .delete(`/api/reservaciones/${creada.body.data.reservacion.id}`)
      .set('Authorization', `Bearer ${tokenPara(ADMIN)}`);

    expect(res.status).toBe(200);
  });

  it('liberar el horario tras cancelar permite reservar de nuevo esa mesa/fecha/hora', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    await request(app)
      .delete(`/api/reservaciones/${creada.body.data.reservacion.id}`)
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`);

    const res = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_2)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 3 });

    expect(res.status).toBe(201);
  });
});

describe('GET /api/reservaciones (solo admin)', () => {
  it('rechaza el acceso a un cliente (403)', async () => {
    const res = await request(app)
      .get('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`);
    expect(res.status).toBe(403);
  });

  it('permite el acceso a un admin', async () => {
    const res = await request(app)
      .get('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(ADMIN)}`);
    expect(res.status).toBe(200);
  });
});

describe('PUT /api/reservaciones/:id/estado (solo admin)', () => {
  it('actualiza el estado de una reservación', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .put(`/api/reservaciones/${creada.body.data.reservacion.id}/estado`)
      .set('Authorization', `Bearer ${tokenPara(ADMIN)}`)
      .send({ estado: 'confirmada' });

    expect(res.status).toBe(200);
    expect(res.body.data.reservacion.estado).toBe('confirmada');
  });

  it('rechaza un estado no válido (400)', async () => {
    const creada = await request(app)
      .post('/api/reservaciones')
      .set('Authorization', `Bearer ${tokenPara(CLIENTE_1)}`)
      .send({ mesaId: 1, fecha: '2027-01-10', hora: '20:00', numeroPersonas: 2 });

    const res = await request(app)
      .put(`/api/reservaciones/${creada.body.data.reservacion.id}/estado`)
      .set('Authorization', `Bearer ${tokenPara(ADMIN)}`)
      .send({ estado: 'no_existe' });

    expect(res.status).toBe(400);
  });
});
