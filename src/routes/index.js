'use strict';

const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const mesaRoutes = require('./mesa.routes');
const reservacionRoutes = require('./reservacion.routes');

router.use('/auth', authRoutes);
router.use('/mesas', mesaRoutes);
router.use('/reservaciones', reservacionRoutes);

module.exports = router;
