# models/

Las entidades del dominio (Usuario, Mesa, Reservacion) se definen como
modelos de **Prisma** en `prisma/schema.prisma`; Prisma genera el cliente
tipado a partir de ese archivo, por lo que no se duplica el modelo aquí.

Esta carpeta se mantiene por la arquitectura definida para el proyecto y
queda disponible para clases de dominio adicionales (por ejemplo, Value
Objects o entidades que no mapeen 1 a 1 con una tabla) si el proyecto crece.
