// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ImprintNoProgramCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.IMPRINT_NO_PROGRAM_CREATION_FAILED; 
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ImprintNoProgramCreationFailedError;