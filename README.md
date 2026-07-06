# API Restaurante

API REST para la gestión integral de un restaurante: registro e inicio de sesión
de usuarios, autenticación con JWT, autorización por roles, gestión de mesas y
gestión de reservaciones con validación de disponibilidad.

## Tabla de contenido

- [Descripción](#descripción)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Correcciones a la base de datos](#correcciones-a-la-base-de-datos)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Prisma: cliente, migraciones y seed](#prisma-cliente-migraciones-y-seed)
- [Ejecución](#ejecución)
- [Documentación Swagger](#documentación-swagger)
- [Colección de Postman](#colección-de-postman)
- [Pruebas](#pruebas)
- [Endpoints](#endpoints)
- [Ejemplos de uso](#ejemplos-de-uso)
- [Despliegue](#despliegue)
- [Buenas prácticas de Git / commits sugeridos](#buenas-prácticas-de-git--commits-sugeridos)
- [Autor](#autor)

## Descripción

La API permite:

- Registrar clientes y autenticarlos con JWT.
- Autorizar acciones según el rol del usuario (`cliente` / `admin`).
- Administrar mesas (alta, edición, baja lógica) y consultarlas públicamente.
- Crear reservaciones validando capacidad de la mesa y choques de horario
  (no se puede reservar la misma mesa, fecha y hora dos veces).
- Administrar el ciclo de vida de una reservación (`pendiente` → `confirmada`
  / `cancelada` → `finalizada`).

## Tecnologías

| Categoría        | Tecnología                          |
|-------------------|--------------------------------------|
| Runtime           | Node.js                              |
| Framework HTTP    | Express.js 5                         |
| Base de datos     | PostgreSQL                           |
| ORM               | Prisma ORM                           |
| Autenticación     | JWT (jsonwebtoken)                   |
| Hash de passwords | bcryptjs                             |
| Validación        | express-validator                    |
| Documentación API | Swagger / OpenAPI (swagger-jsdoc + swagger-ui-express) |
| Calidad de código | ESLint + Prettier                    |
| Pruebas           | Jest + Supertest                     |
| Seguridad HTTP    | helmet, cors                         |
| Logs              | morgan                               |

## Arquitectura

Arquitectura en capas (Clean Architecture / SOLID), separando responsabilidades:

```
restaurant-api/
├── src/
│   ├── config/        # env.js, swagger.js
│   ├── controllers/   # capa HTTP: recibe req/res, delega en services
│   ├── database/      # cliente único de Prisma (singleton)
│   ├── middlewares/    # auth (JWT/roles), validación, errores
│   ├── repositories/   # única capa que habla con Prisma
│   ├── services/       # reglas de negocio (no conocen Express)
│   ├── routes/          # definición de endpoints + docs Swagger
│   ├── utils/            # ApiError, asyncHandler, jwt.util, apiResponse
│   ├── validators/       # reglas de express-validator por recurso
│   └── app.js             # construcción de la app Express (testeable)
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.js
├── tests/                 # Jest + Supertest (mock de Prisma en memoria)
├── postman/               # colección de Postman
├── database/database.sql  # script SQL corregido y comentado
├── index.js               # arranque del servidor HTTP
└── ...
```

**Flujo de una petición:** `routes` → middlewares (`authenticateJWT`,
`requireRole`, validadores) → `controllers` (HTTP) → `services` (reglas de
negocio) → `repositories` (acceso a datos con Prisma).

Esto permite, por ejemplo, testear `services` sin un framework HTTP, o cambiar
Prisma por otro ORM sin tocar controladores ni reglas de negocio.

## Correcciones a la base de datos

El script SQL proporcionado usaba una sintaxis válida pero incompleta frente al
modelo de datos pedido. Cambios aplicados en `database/database.sql`
(mismo motor, **PostgreSQL**, tal como estaba el script original):

1. **`usuarios`**: se agregaron `activo` (permite inhabilitar una cuenta sin
   borrarla) y `updated_at`.
2. **`mesas`**: se renombró `disponible` → `activa`, reinterpretada como bandera
   de **soft delete** (si la mesa existe físicamente o fue retirada), y se
   agregó `ubicacion`. La disponibilidad **real** de una mesa (¿está libre a
   las 20:00 del 10 de julio?) ya no es una columna fija: se calcula
   consultando la tabla `reservaciones`, porque una misma mesa puede estar
   libre en un horario y ocupada en otro el mismo día.
3. **`reservaciones`**: se agregó el estado `finalizada` al `CHECK` (pedido en
   el modelo de datos pero ausente en el script original), se agregó
   `updated_at`, y se agregó un índice `(mesa_id, fecha, hora)` para acelerar
   la validación de choques de horario. **No se agregó `UNIQUE`** sobre esas
   columnas a propósito: una reservación `cancelada` no debe bloquear ese
   horario para siempre, así que esa regla de negocio vive en la capa de
   servicio (`src/services/reservacion.service.js`), no en una restricción
   rígida de base de datos.
4. Se agregó `ON DELETE RESTRICT` explícito en las llaves foráneas para evitar
   borrados accidentales en cascada de usuarios/mesas con historial de
   reservaciones.
5. Se documenta explícitamente que `password` siempre almacena un **hash
   bcrypt**, nunca texto plano; el `INSERT` de datos de prueba del script SQL
   usa un hash de ejemplo, pero el seed real (recomendado) es
   `prisma/seed.js`, que genera el hash con Node en tiempo de ejecución.

> Estas mismas correcciones están reflejadas 1 a 1 en `prisma/schema.prisma`.

## Instalación

Requisitos: Node.js 18+, PostgreSQL 13+ (local, Docker, o un servicio como
Railway/Render/Supabase).

```bash
git clone <url-del-repositorio>
cd restaurant-api
npm install
cp .env.example .env
# edita .env con tu cadena de conexión y tu JWT_SECRET
```

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable            | Descripción                                              |
|----------------------|-----------------------------------------------------------|
| `PORT`               | Puerto HTTP del servidor (default `3000`)                  |
| `NODE_ENV`           | `development` \| `production` \| `test`                   |
| `DATABASE_URL`       | Cadena de conexión de PostgreSQL para Prisma               |
| `JWT_SECRET`         | Secreto usado para firmar/verificar los JWT                |
| `JWT_EXPIRES_IN`     | Expiración del token (`2h` por defecto)                    |
| `BCRYPT_SALT_ROUNDS` | Rondas de sal para bcrypt (`10` por defecto)                |
| `CORS_ORIGIN`        | Orígenes permitidos separados por coma (vacío = todos, dev) |

**Nunca subas tu archivo `.env` al repositorio** (ya está en `.gitignore`).

## Prisma: cliente, migraciones y seed

```bash
# genera el cliente de Prisma a partir de prisma/schema.prisma
npx prisma generate

# crea la base de datos y aplica las migraciones (entorno de desarrollo)
npx prisma migrate dev --name init

# llena la base de datos con usuarios, mesas y reservaciones de ejemplo
npm run seed
```

Credenciales que deja el seed (password de prueba `123456` para los 3):

| Correo              | Rol      |
|----------------------|----------|
| `carlos@email.com`   | admin    |
| `ana@email.com`      | cliente  |
| `luis@email.com`     | cliente  |

En producción usa `npx prisma migrate deploy` (no `migrate dev`), que no
intenta generar migraciones nuevas ni solicita confirmación interactiva.

## Ejecución

```bash
npm run dev     # desarrollo, con recarga automática (node --watch)
npm start       # producción
```

El servidor queda disponible en `http://localhost:3000` (o el `PORT` que
configures) y expone:

- `GET /` → información básica de la API.
- `GET /api-docs` → documentación interactiva Swagger.
- `GET /api-docs.json` → especificación OpenAPI en JSON crudo.
- `GET|POST|PUT|DELETE /api/...` → endpoints de negocio (ver abajo).

## Documentación Swagger

100% de los endpoints están documentados con `@openapi` en cada archivo de
`src/routes/*.js`: descripción, parámetros, request body, responses,
ejemplos, esquemas reutilizables y autenticación Bearer.

Disponible en **`/api-docs`** una vez levantado el servidor.

## Colección de Postman

Archivo: `postman/restaurant-api.postman_collection.json`.

Incluye: registro, login (cliente y admin), perfil, CRUD de mesas, CRUD de
reservaciones, variables de colección (`base_url`, `token`, `admin_token`,
`mesa_id`, `reservacion_id`) y **captura automática del JWT**: cada request
de login guarda el token devuelto en la variable correspondiente mediante un
script de test de Postman, así las siguientes peticiones ya lo usan sin
copiar/pegar manualmente.

Importar en Postman: `File → Import` → seleccionar el archivo.

## Pruebas

```bash
npm test
```

Se usa **Jest + Supertest**, con un mock en memoria de Prisma
(`tests/__mocks__/prisma.client.js`) para no depender de una base de datos
real al correr la suite. Cobertura incluida:

- Registro (éxito, correo duplicado, correo inválido, intento de
  autoasignar rol `admin`).
- Login (éxito, credenciales incorrectas).
- JWT inválido y JWT expirado (401 con mensaje específico).
- Autorización por roles (`requireRole`) en mesas y reservaciones.
- CRUD de mesas, incluyendo número duplicado y datos inválidos.
- Soft delete de mesas (no se borra físicamente el registro).
- CRUD de reservaciones, **doble reservación (409)**, capacidad excedida,
  fecha en el pasado.
- Cancelación de reservaciones: un cliente solo puede cancelar las suyas; un
  admin puede cancelar cualquiera.

## Endpoints

### Auth

| Método | Ruta                  | Acceso              | Descripción                |
|--------|-----------------------|----------------------|-----------------------------|
| POST   | `/api/auth/register`  | Público              | Registra un cliente         |
| POST   | `/api/auth/login`     | Público              | Retorna un JWT               |
| GET    | `/api/auth/perfil`    | Autenticado          | Perfil del usuario actual   |

### Mesas

| Método | Ruta               | Acceso        | Descripción                                  |
|--------|--------------------|----------------|-----------------------------------------------|
| GET    | `/api/mesas`        | Público        | Lista mesas activas (filtros: `capacidad`, `disponibilidad`) |
| GET    | `/api/mesas/:id`    | Público        | Obtiene una mesa                              |
| POST   | `/api/mesas`        | Admin          | Crea una mesa                                 |
| PUT    | `/api/mesas/:id`    | Admin          | Actualiza una mesa                            |
| DELETE | `/api/mesas/:id`    | Admin          | Baja lógica (soft delete)                     |

### Reservaciones

| Método | Ruta                          | Acceso                   | Descripción                                     |
|--------|-------------------------------|----------------------------|---------------------------------------------------|
| POST   | `/api/reservaciones`          | Cliente/Admin autenticado | Crea una reservación (valida choque de horario, `409` si ya existe) |
| GET    | `/api/reservaciones/mis`      | Autenticado               | Reservaciones del usuario actual                  |
| GET    | `/api/reservaciones`          | Admin                     | Lista todas (filtros: `fecha`, `estado`, `cliente`, `mesa`) |
| PUT    | `/api/reservaciones/:id/estado` | Admin                   | Cambia el estado de una reservación               |
| DELETE | `/api/reservaciones/:id`      | Autenticado                | Cancela una reservación (cliente: solo las propias) |

Formato uniforme de error en todos los endpoints:

```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": []
}
```

## Ejemplos de uso

```bash
# Registro
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Ana García","correo":"ana@email.com","password":"123456"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"ana@email.com","password":"123456"}'

# Crear una reservación (usa el token devuelto por login)
curl -X POST http://localhost:3000/api/reservaciones \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"mesaId":1,"fecha":"2026-07-15","hora":"20:00","numeroPersonas":4}'
```

## Despliegue

Ver también `docs/DEPLOY.md` para el paso a paso ampliado.

### Railway (resumen)

1. Crea un proyecto y agrega un plugin de **PostgreSQL**; copia la
   `DATABASE_URL` que Railway genera.
2. Agrega un servicio para este repositorio (deploy desde GitHub).
3. Define las variables de entorno (`DATABASE_URL`, `JWT_SECRET`,
   `JWT_EXPIRES_IN`, `BCRYPT_SALT_ROUNDS`, `NODE_ENV=production`).
4. Build command: `npm install && npx prisma generate`.
5. Start command: `npx prisma migrate deploy && npm start`.
6. Verifica `/api-docs` en la URL pública que asigna Railway.

### Render (resumen)

1. Crea una base de datos PostgreSQL en Render (o usa una externa) y copia
   su `Internal/External Database URL`.
2. Crea un **Web Service** apuntando a este repositorio.
3. Build command: `npm install && npx prisma generate`.
4. Start command: `npx prisma migrate deploy && npm start`.
5. Configura las mismas variables de entorno que en Railway.

## Buenas prácticas de Git / commits sugeridos

Historial mínimo recomendado (Conventional Commits):

1. `chore: inicialización del proyecto (package.json, .gitignore, .env.example)`
2. `feat: configuración de Express y servidor base`
3. `feat: configuración de Prisma y esquema de base de datos`
4. `feat: autenticación con JWT`
5. `feat: hash de contraseñas con bcrypt`
6. `feat: CRUD de mesas con soft delete`
7. `feat: CRUD de reservaciones con validación de disponibilidad`
8. `docs: documentación Swagger de todos los endpoints`
9. `test: colección de Postman`
10. `docs: guía de despliegue y README`
11. `test: suite de pruebas con Jest y Supertest`

## Autor

Proyecto académico/profesional generado como ejercicio de arquitectura de
software backend con Node.js, Express, Prisma y PostgreSQL.
