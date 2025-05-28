// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class SubcategoryNotFoundError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.SUBCATEGORY_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = SubcategoryNotFoundError;
