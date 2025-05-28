// @ts-nocheck
const express = require('express');
const router = express.Router();
const weightRouter = require('./weight.routes');
const authMiddleware = require('../../../middlewares/authenticate.middleware');

router.use('/',  weightRouter);



module.exports = router