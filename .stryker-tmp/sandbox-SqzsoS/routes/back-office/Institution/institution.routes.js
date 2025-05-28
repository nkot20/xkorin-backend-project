// @ts-nocheck
const Joi = require('joi');
const express = require('express');
const router = express.Router();
const institutionService = require('../../../services/InstitutionService');
const logger = require("../../../logger");
const asyncHandler = require('../../../middlewares/asyncHandler');
const institutionController = require('../../../controllers/institution.controller');


// Create a new institution
router.post('/create', asyncHandler(institutionController.createInstitution));

// Retrieve all institutions
router.get('/', asyncHandler(institutionController.getAllInstitutions));

// Retrieve a single institution by ID
router.get('/:id', asyncHandler(institutionController.getInstitutionById));

module.exports = router;