'use strict';

const app = require('./src/app');
const { env, validarVariablesObligatorias } = require('./src/config/env');

validarVariablesObligatorias();

app.listen(env.PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${env.PORT}`);
  console.log(`Documentación Swagger en http://localhost:${env.PORT}/api-docs`);
  console.log(`Entorno: ${env.NODE_ENV}`);
});
