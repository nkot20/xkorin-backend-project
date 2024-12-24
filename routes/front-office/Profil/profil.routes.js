const Joi = require('joi');
const express = require('express');
const router = express.Router();
const asyncHandler = require('../../../middlewares/asyncHandler');
const profilService = require('../../../services/ProfilService');
const logger = require('../../../logger');

/**
 * @route GET /:isoCode
 * @desc Get profiles by ISO code language
 * @access Public
 * @param {string} isoCode - The ISO code for the language
 */
router.get(
    '/',
    asyncHandler(async (req, res) => {
      const isoCode = req.lang;
      const profils = await profilService.getAllProfilsByLanguage(isoCode);
      return res.status(200).send(profils);
    })
  );
  

module.exports = router;
