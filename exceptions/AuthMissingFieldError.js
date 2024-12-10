// exceptions/AuthMissingFieldError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthMissingFieldError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_MISSING_FIELD;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthMissingFieldError;
