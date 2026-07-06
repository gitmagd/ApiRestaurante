# Guía de despliegue

## Railway

1. **Base de datos**
   - En el dashboard de Railway: `New` → `Database` → `PostgreSQL`.
   - Railway genera automáticamente una variable `DATABASE_URL`. Cópiala o
     enlázala directamente al servicio de la API (Railway permite referenciar
     variables entre servicios con `${{Postgres.DATABASE_URL}}`).

2. **Servicio de la API**
   - `New` → `GitHub Repo` → selecciona este repositorio.
   - Railway detecta Node.js automáticamente a partir de `package.json`.

3. **Variables de entorno** (Settings → Variables):
   ```
   DATABASE_URL=<generada por el plugin de PostgreSQL>
   JWT_SECRET=<un secreto largo y aleatorio>
   JWT_EXPIRES_IN=2h
   BCRYPT_SALT_ROUNDS=10
   NODE_ENV=production
   PORT=3000
   ```

4. **Prisma / migraciones**
   - Build command (Settings → Build): `npm install && npx prisma generate`
   - Start command (Settings → Deploy): `npx prisma migrate deploy && npm start`
   - `migrate deploy` aplica las migraciones existentes en `prisma/migrations`
     sin pedir confirmación interactiva ni intentar crear migraciones nuevas
     (a diferencia de `migrate dev`, que es solo para desarrollo local).

5. **Swagger**
   - Una vez desplegado, Railway asigna un dominio público (Settings →
     Networking → Generate Domain). La documentación queda en
     `https://<tu-dominio>.up.railway.app/api-docs`.

## Render

1. **Base de datos**
   - Dashboard → `New` → `PostgreSQL`. Copia la **Internal Database URL**
     (si tu Web Service vive en la misma región de Render) o la **External
     Database URL** si te conectas desde fuera.

2. **Variables de entorno**
   - Dashboard → tu Web Service → `Environment`:
   ```
   DATABASE_URL=<Internal o External Database URL de Render>
   JWT_SECRET=<un secreto largo y aleatorio>
   JWT_EXPIRES_IN=2h
   BCRYPT_SALT_ROUNDS=10
   NODE_ENV=production
   ```
   Render asigna `PORT` automáticamente; no es necesario definirlo a mano
   (el `index.js` del proyecto ya usa `process.env.PORT` con fallback a 3000).

3. **Build**
   - `New` → `Web Service` → conecta el repositorio de GitHub.
   - **Build Command:** `npm install && npx prisma generate`

4. **Start**
   - **Start Command:** `npx prisma migrate deploy && npm start`

5. **Base de datos y verificación**
   - Tras el primer deploy exitoso, confirma las tablas desde el panel de
     PostgreSQL de Render o conectándote con `psql`/una GUI usando la
     External Database URL.
   - Verifica la API en `https://<tu-servicio>.onrender.com/api-docs`.

## Notas comunes a ambas plataformas

- Nunca subas `.env` al repositorio; configura las variables directamente en
  el panel de la plataforma.
- Si necesitas volver a poblar datos de ejemplo en el entorno desplegado,
  ejecuta `npm run seed` desde una shell/consola remota de la plataforma
  (Railway y Render ofrecen una consola/one-off command para esto), nunca
  automáticamente en cada deploy de producción.
- `npx prisma migrate deploy` es idempotente: si ya se aplicaron las
  migraciones, no vuelve a ejecutarlas.
