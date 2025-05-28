// @ts-nocheck
const express = require('express');
const router = express.Router();
const imprintProgramRoutes = require('./imprintProgramRoutes');

router.use('/', imprintProgramRoutes);



module.exports = router