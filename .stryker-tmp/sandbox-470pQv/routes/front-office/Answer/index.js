// @ts-nocheck
const express = require('express');
const router = express.Router();
const answerRouter = require('./answer.routes');
const authMiddleware = require('../../../middlewares/authenticate.middleware');

router.use('/', answerRouter);

module.exports = router