// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class InvalidGrantError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.INVALID_GRANT;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = InvalidGrantError;