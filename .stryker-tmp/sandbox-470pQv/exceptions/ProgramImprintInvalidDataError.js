// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProgramImprintInvalidDataError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROFILE_INVALID_INPUT;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramImprintInvalidDataError; 