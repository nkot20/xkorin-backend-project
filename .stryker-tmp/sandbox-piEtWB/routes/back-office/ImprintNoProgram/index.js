// @ts-nocheck
const express = require('express');
const router = express.Router();
const imprintNoProgram = require('./imprintNoProgram.routes');

router.use('/', imprintNoProgram);



module.exports = router