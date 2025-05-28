// @ts-nocheck
const Joi = require('joi');
const express = require('express');
const router = express.Router();
const logger = require('../../../logger');
const subcategoryController = require('../../../controllers/subcategory.controller');
const asyncHandler = require('../../../middlewares/asyncHandler');
router.get(
    '/:idCategory',
    asyncHandler(subcategoryController.getSubCategoriesByCategory.bind(subcategoryController))
  );
  



module.exports = router;