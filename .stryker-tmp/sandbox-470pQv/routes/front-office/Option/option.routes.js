// @ts-nocheck
const Joi = require('joi');
const express = require('express');
const router = express.Router();
const asyncHandler = require('../../../middlewares/asyncHandler');
const optionService = require('../../../services/OptionService');
const logger = require('../../../logger');
const optionController = require('../../../controllers/option.controller');

/**
 * @route GET /:isoCode
 * @desc Get options by ISO code language
 * @access Public
 * @param {string} isoCode - The ISO code for the language
 */
router.get('/', asyncHandler(optionController.getAllOptionsByLanguage));

module.exports = router;
