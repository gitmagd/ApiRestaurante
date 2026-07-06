'use strict';

jest.mock('../src/database/prisma.client', () => require('./__mocks__/prisma.client'));

const request = require('supertest');
const prismaMock = require('./__mocks__/prisma.client');

let app;

beforeAll(() => {
  app = require('../src/app');
});

async function crearUsuarioYObtenerToken(rol) {
  const correo = `${rol}_${Date.now()}@email.com`;
  await request(app)
    .post('/api/auth/register')
    .send({ nombre: `Usuario ${rol}`, correo, password: '123456' });

  const loginRes = await request(app).post('/api/auth/login').send({ correo, password: '123456' });
  let token = loginRes.body.data.token;

  if (rol === 'admin') {
    // Genera directamente un token de admin (no hay endpoint público
    // para "ascender" un usuario, es una decisión de negocio correcta).
    const jwt = require('jsonwebtoken');
    const { env } = require('../src/config/env');
    const payload = require('jsonwebtoken').decode(token);
    token = jwt.sign({ id: payload.id, correo, rol: 'admin' }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });
  }

  return token;
}

beforeEach(() => {
  prismaMock.__reset();
});

describe('GET /api/mesas (público)', () => {
  it('lista solo mesas activas', async () => {
    prismaMock.__reset({
      seedMesas: [
        { id: 1, numero: 1, capacidad: 2, ubicacion: 'Terraza', activa: true, createdAt: new Date() },
        { id: 2, numero: 2, capacidad: 4, ubicacion: 'Salón', activa: false, createdAt: new Date() },
      ],
    });

    const res = await request(app).get('/api/mesas');
    expect(res.status).toBe(200);
    expect(res.body.data.mesas).toHaveLength(1);
    expect(res.body.data.mesas[0].numero).toBe(1);
  });
});

describe('POST /api/mesas (roles)', () => {
  it('rechaza la creación sin token (401)', async () => {
    const res = await request(app).post('/api/mesas').send({ numero: 1, capacidad: 4 });
    expect(res.status).toBe(401);
  });

  it('rechaza la creación con rol cliente (403)', async () => {
    const tokenCliente = await crearUsuarioYObtenerToken('cliente');
    const res = await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenCliente}`)
      .send({ numero: 1, capacidad: 4 });
    expect(res.status).toBe(403);
  });

  it('permite la creación con rol admin (201)', async () => {
    const tokenAdmin = await crearUsuarioYObtenerToken('admin');
    const res = await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ numero: 10, capacidad: 4, ubicacion: 'Terraza' });

    expect(res.status).toBe(201);
    expect(res.body.data.mesa.numero).toBe(10);
  });

  it('rechaza número de mesa duplicado (409)', async () => {
    const tokenAdmin = await crearUsuarioYObtenerToken('admin');
    await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ numero: 10, capacidad: 4 });

    const res = await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ numero: 10, capacidad: 2 });

    expect(res.status).toBe(409);
  });

  it('rechaza datos inválidos (400)', async () => {
    const tokenAdmin = await crearUsuarioYObtenerToken('admin');
    const res = await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ numero: -1, capacidad: 0 });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/mesas/:id (soft delete)', () => {
  it('desactiva la mesa en lugar de borrarla físicamente', async () => {
    const tokenAdmin = await crearUsuarioYObtenerToken('admin');
    const creada = await request(app)
      .post('/api/mesas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ numero: 20, capacidad: 4 });

    const idMesa = creada.body.data.mesa.id;

    const res = await request(app)
      .delete(`/api/mesas/${idMesa}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.status).toBe(200);

    const listado = await request(app).get('/api/mesas');
    expect(listado.body.data.mesas.find((m) => m.id === idMesa)).toBeUndefined();
  });
});
