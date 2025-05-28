// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class EmailConfirmationSentError extends CustomError {
    constructor(lang = 'en') {
        const errorDetails = ERROR_CATALOG.EMAIL_CONFIRMATION_SENT;
        super(errorDetails.code, errorDetails.status, errorDetails.messages[lang] || errorDetails.messages.en);
    }
}

module.exports = EmailConfirmationSentError; 