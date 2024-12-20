const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ServerInternalError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.SERVER_INTERNAL_ERROR;
        const message = errorDetails.messages[language] || errorDetails.messages.en;
        super(errorDetails.code, errorDetails.status, message);
    }
}

module.exports = ServerInternalError;
