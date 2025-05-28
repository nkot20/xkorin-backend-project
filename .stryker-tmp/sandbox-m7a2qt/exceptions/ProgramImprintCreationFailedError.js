// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProgramImprintCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROGRAM_CREATION_FAILED; 
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramImprintCreationFailedError; 