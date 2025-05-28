// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class EmailSendingFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.EMAIL_SENDING_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = EmailSendingFailedError;
