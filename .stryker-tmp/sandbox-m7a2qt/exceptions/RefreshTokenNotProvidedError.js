// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class RefreshTokenNotProvidedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.REFRESH_TOKEN_NOT_PROVIDED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = RefreshTokenNotProvidedError;
