const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class PasswordResetUserNotFoundError extends CustomError {
    constructor(lang = 'en') {
        const errorDetails = ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
        this.lang = lang;
    }
        getMessage() {
        return this.messages[this.lang] || this.messages['en'];
    }

}

module.exports = PasswordResetUserNotFoundError;
