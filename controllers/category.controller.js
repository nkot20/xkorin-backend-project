const crypto = require('crypto');
const logger = require('../logger');
const timestamp = new Date();
const categoryService = require('../services/CategoryService');
const CategoryNotFoundError = require('../exceptions/CategoryNotFoundError');

class CategoryController {
    async getAllCategories(req, res, next) {
      const isoCode = req.lang;
      const categories = await categoryService.getAllCategoriesByLanguage(isoCode);
      
      if (!categories || categories.length === 0) {
        throw new CategoryNotFoundError();
      }
  
      res.status(200).json(categories);
    }
    
  }

module.exports = new CategoryController();
