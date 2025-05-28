// @ts-nocheck
const Joi = require('joi');
const express = require('express');
const router = express.Router();
const asyncHandler = require('../../../middlewares/asyncHandler');
const logger = require('../../../logger');
const profilController = require('../../../controllers/profil.controller');

/**
 * @route GET /:isoCode
 * @desc Get profiles by ISO code language
 * @access Public
 * @param {string} isoCode - The ISO code for the language
 */

  router.get(
    '/',
    asyncHandler(profilController.getAllProfils.bind(profilController))
  );

module.exports = router;
