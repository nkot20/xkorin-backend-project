const express = require('express');
const router = express.Router();
const dashboardInstitutionRouter = require('./dashboardInstitution.routes');
const authMiddleware = require('../../../middlewares/authenticate.middleware');

router.use('/', dashboardInstitutionRouter);

module.exports = router