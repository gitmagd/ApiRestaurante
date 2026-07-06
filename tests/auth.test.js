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

beforeEach(() => {
  prismaMock.__reset();
});

describe('POST /api/auth/register', () => {
  it('registra un usuario nuevo como cliente y no permite fijar el rol desde el body', async () => {
    const res = await request(app).post('/api/auth/register').send({
      nombre: 'Ana García',
      correo: 'ana@email.com',
      password: '123456',
      rol: 'admin', // intento de escalamiento de privilegios, debe ser ignorado
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.usuario.rol).toBe('cliente');
    expect(res.body.data.usuario.password).toBeUndefined();
  });

  it('rechaza el registro con un correo inválido (400)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Ana', correo: 'no-es-correo', password: '123456' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rechaza el registro si el correo ya existe (409)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Ana', correo: 'ana@email.com', password: '123456' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Ana Otra', correo: 'ana@email.com', password: '654321' });

    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Ana García', correo: 'ana@email.com', password: '123456' });
  });

  it('retorna un JWT válido con credenciales correctas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'ana@email.com', password: '123456' });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();

    const payload = jwt.verify(res.body.data.token, env.JWT_SECRET);
    expect(payload.correo).toBe('ana@email.com');
    expect(payload.rol).toBe('cliente');
  });

  it('rechaza credenciales incorrectas (401)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'ana@email.com', password: 'incorrecta' });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/perfil (JWT)', () => {
  it('rechaza la petición sin token (401)', async () => {
    const res = await request(app).get('/api/auth/perfil');
    expect(res.status).toBe(401);
  });

  it('rechaza un token con firma inválida (401)', async () => {
    const tokenInvalido = jwt.sign({ id: 1, correo: 'x@x.com', rol: 'cliente' }, 'otro_secreto');
    const res = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${tokenInvalido}`);
    expect(res.status).toBe(401);
  });

  it('rechaza un token expirado (401) con mensaje específico', async () => {
    const tokenExpirado = jwt.sign(
      { id: 1, correo: 'ana@email.com', rol: 'cliente' },
      env.JWT_SECRET,
      { expiresIn: -10 } // ya expiró
    );
    const res = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${tokenExpirado}`);

    expect(res.status).toBe(401);
    expect(res.body.message.toLowerCase()).toContain('expirado');
  });

  it('retorna el perfil con un token válido', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Ana García', correo: 'ana@email.com', password: '123456' });
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'ana@email.com', password: '123456' });

    const res = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.usuario.correo).toBe('ana@email.com');
  });
});
