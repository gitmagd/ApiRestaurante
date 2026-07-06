-- ============================================
-- API RESTAURANTE - Script de Base de Datos (PostgreSQL)
-- ============================================
-- CAMBIOS REALIZADOS RESPECTO AL SCRIPT ORIGINAL
-- (ver README.md sección "Correcciones a la base de datos" para el detalle):
--   1. usuarios: se agregaron las columnas "activo" y "updated_at"
--      (requeridas por el modelo de datos y para poder inhabilitar
--      cuentas sin borrarlas -> soft delete).
--   2. mesas: se renombró "disponible" -> "activa" (bandera de soft delete)
--      y se agregó "ubicacion" (varchar, opcional). La disponibilidad
--      REAL de una mesa para una fecha/hora ya no se guarda como columna
--      fija: se calcula en tiempo de consulta contra la tabla
--      "reservaciones" (una mesa activa puede estar libre a las 12:00
--      y ocupada a las 20:00 el mismo día).
--   3. reservaciones: se agregó el estado "finalizada" al CHECK, se
--      agregó "updated_at", y se agregó un índice compuesto
--      (mesa_id, fecha, hora) para acelerar la validación de choques
--      de horario (no es UNIQUE a nivel de BD porque una reservación
--      "cancelada" NO debe bloquear ese horario; esa regla de negocio
--      se valida en la capa de servicio de la API, ver
--      src/services/reservacion.service.js).
--   4. Se agregó ON DELETE RESTRICT explícito en las llaves foráneas
--      para evitar borrados accidentales en cascada.
--   5. password ahora se documenta explícitamente como HASH bcrypt,
--      nunca texto plano (la API nunca inserta contraseñas planas).
-- ============================================

-- ============================================
-- TABLA: usuarios
-- ============================================
CREATE TABLE usuarios (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    correo      VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL, -- hash bcrypt, nunca texto plano
    rol         VARCHAR(20) NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'admin')),
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================
-- TABLA: mesas
-- ============================================
CREATE TABLE mesas (
    id          SERIAL PRIMARY KEY,
    numero      INT NOT NULL UNIQUE,
    capacidad   INT NOT NULL CHECK (capacidad > 0),
    ubicacion   VARCHAR(100),
    activa      BOOLEAN NOT NULL DEFAULT TRUE, -- soft delete
    created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================
-- TABLA: reservaciones
-- ============================================
CREATE TABLE reservaciones (
    id              SERIAL PRIMARY KEY,
    fecha           DATE NOT NULL,
    hora            TIME NOT NULL,
    numero_personas INT NOT NULL CHECK (numero_personas > 0),
    estado          VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                        CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'finalizada')),
    usuario_id      INT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    mesa_id         INT NOT NULL REFERENCES mesas(id) ON DELETE RESTRICT,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reservaciones_mesa_fecha_hora ON reservaciones (mesa_id, fecha, hora);
CREATE INDEX idx_reservaciones_usuario ON reservaciones (usuario_id);

-- ============================================
-- DATOS DE PRUEBA
-- ============================================
-- NOTA: estos hashes corresponden a la contraseña "123456" cifrada con
-- bcrypt (10 salt rounds). Este INSERT es solo para referencia manual;
-- el seed real y recomendado es prisma/seed.js (usa bcrypt en Node).
INSERT INTO usuarios (nombre, correo, password, rol) VALUES
    ('Carlos Mendoza', 'carlos@email.com', '$2b$10$V6qXwq0m7c4Uu1sM8y0Jy.5s0d1c7wq2Cw4Y0t1Zk8G0V7GgQe1p2', 'admin'),
    ('Ana García',      'ana@email.com',    '$2b$10$V6qXwq0m7c4Uu1sM8y0Jy.5s0d1c7wq2Cw4Y0t1Zk8G0V7GgQe1p2', 'cliente'),
    ('Luis Pérez',      'luis@email.com',   '$2b$10$V6qXwq0m7c4Uu1sM8y0Jy.5s0d1c7wq2Cw4Y0t1Zk8G0V7GgQe1p2', 'cliente');

INSERT INTO mesas (numero, capacidad, ubicacion, activa) VALUES
    (1, 2, 'Terraza', TRUE),
    (2, 4, 'Salón principal', TRUE),
    (3, 6, 'Salón principal', TRUE);

INSERT INTO reservaciones (fecha, hora, numero_personas, estado, usuario_id, mesa_id) VALUES
    ('2026-07-10', '12:00', 2, 'confirmada', 2, 1),
    ('2026-07-10', '14:00', 4, 'pendiente',  3, 2),
    ('2026-07-11', '19:00', 5, 'pendiente',  2, 3);

-- ============================================
-- VERIFICAR DATOS
-- ============================================
SELECT * FROM usuarios;
SELECT * FROM mesas;
SELECT * FROM reservaciones;
