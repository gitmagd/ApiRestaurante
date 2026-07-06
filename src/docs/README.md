# docs/

La documentación Swagger/OpenAPI del proyecto está distribuida así:

- `src/config/swagger.js`: configuración base de OpenAPI (info, servers,
  tags, esquemas reutilizables como `Usuario`, `Mesa`, `Reservacion`,
  `ErrorResponse`, y el esquema de seguridad `bearerAuth`).
- `src/routes/*.js`: cada endpoint documenta sus parámetros, request body y
  responses con bloques de comentario `@openapi` justo encima de la ruta que
  describen, para que la documentación nunca quede desincronizada del código.

La especificación final se sirve en `/api-docs` (Swagger UI) y en
`/api-docs.json` (JSON crudo de OpenAPI).
