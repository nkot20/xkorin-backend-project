// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ServerInternalError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.SERVER_INTERNAL_ERROR;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ServerInternalError;
 