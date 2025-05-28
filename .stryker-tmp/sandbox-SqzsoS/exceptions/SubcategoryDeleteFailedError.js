// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class SubcategoryDeleteFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.SUBCATEGORY_DELETE_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = SubcategoryDeleteFailedError;
