// exceptions/AuthUserExistsError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthUserExistsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_USER_EXISTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthUserExistsError;
