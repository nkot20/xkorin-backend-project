// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class CategoryDeleteFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.CATEGORY_DELETE_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = CategoryDeleteFailedError;