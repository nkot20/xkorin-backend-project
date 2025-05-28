// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class CategoryUpdateFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.CATEGORY_UPDATE_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = CategoryUpdateFailedError;
