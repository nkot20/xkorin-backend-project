// exceptions/PasswordResetTooManyRequestsError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class PasswordResetTooManyRequestsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = PasswordResetTooManyRequestsError;
