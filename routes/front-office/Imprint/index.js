const express = require('express');
const router = express.Router();
const imprintRouter = require('./imprint.routes');
const authMiddleware = require('../../../middlewares/authenticate.middleware');

router.use('/', imprintRouter);



module.exports = router