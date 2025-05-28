// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class CategoryCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.CATEGORY_CREATION_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = CategoryCreationFailedError;
