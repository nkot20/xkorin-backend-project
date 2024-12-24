const Joi = require('joi');
const express = require('express');
const subCategoryService = require('../../../services/SubCategoryService');
const router = express.Router();
const logger = require('../../../logger');
const authMiddleware = require('../../../middlewares/authenticate.middleware');
const validateSchema = require("../../../middlewares/validationSchema");

//get all by language isoCode
router.get('/:idCategory', async (req, res) => {
    try {
        const isoCode = req.lang;

        const { idCategory } = req.params;

        const response = await subCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);

        res.status(200).send(response);
    } catch (error) {
        logger.error("Error when getting subcategories", error);
        res.status(500).json({ message: 'Internal server error' });
    }
});



module.exports = router;