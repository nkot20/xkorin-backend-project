const logger = require('../logger');
const subCategoryService = require('../services/SubCategoryService');
const SubcategoryNotFoundError = require('../exceptions/SubcategoryNotFoundError');

class SubCategoryController {
  async getSubCategoriesByCategory(req, res) {
    const isoCode = req.lang;
    const { idCategory } = req.params;

    try {
      const response = await subCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);

      if (!response || response.length === 0) {
        throw new SubcategoryNotFoundError();
      }

      res.status(200).send(response);
    } catch (error) {
      logger.error("Error when getting subcategories:", error.message, { timestamp: new Date() });

      if (error instanceof SubcategoryNotFoundError) {
        res.status(error.status).json({
          code: error.code,
          message: error.messages[isoCode] || error.messages.en,
        });
      } else {
        res.status(500).json({
          message: error.message || 'An internal error occurred while fetching subcategories.',
        });
      }
    }
  }
}

module.exports = new SubCategoryController();
