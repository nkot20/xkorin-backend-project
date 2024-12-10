// exceptions/AuthInvalidCredentialsError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthInvalidCredentialsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_INVALID_CREDENTIALS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthInvalidCredentialsError;
