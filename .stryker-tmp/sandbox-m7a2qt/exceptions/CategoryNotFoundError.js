// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class CategoryNotFoundError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.CATEGORY_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = CategoryNotFoundError;
