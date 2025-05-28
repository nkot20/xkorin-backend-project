// @ts-nocheck
const express = require('express');
const router = express.Router();
const optionRouter = require('./option.routes');
const authMiddleware = require('../../../middlewares/authenticate.middleware');

router.use('/', optionRouter);

module.exports = router