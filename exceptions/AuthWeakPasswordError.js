// exceptions/AuthWeakPasswordError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthWeakPasswordError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_WEAK_PASSWORD;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthWeakPasswordError;
