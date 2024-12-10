// exceptions/PasswordResetUserNotFoundError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class PasswordResetUserNotFoundError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = PasswordResetUserNotFoundError;
