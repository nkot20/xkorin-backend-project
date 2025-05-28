// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthTokenExpiredError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_TOKEN_EXPIRED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthTokenExpiredError;
