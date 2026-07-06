# schemas/

Las reglas de validación de entrada (body/params/query) se implementan con
**express-validator** en `src/validators/*.js`, y no como esquemas
independientes (Joi, Zod, etc.), para evitar mezclar dos librerías de
validación en el mismo proyecto.

Esta carpeta se mantiene por la arquitectura definida para el proyecto y
queda disponible si en el futuro se migra a un enfoque de esquemas
declarativos (p. ej. Joi) reutilizables entre capas.
