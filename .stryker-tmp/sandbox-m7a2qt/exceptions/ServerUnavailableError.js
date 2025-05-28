// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ServerUnavailableError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.SERVER_UNAVAILABLE;
        const message = errorDetails.messages[language] || errorDetails.messages.en;
        super(errorDetails.code, errorDetails.status, message);
    }
}

module.exports = ServerUnavailableError;
