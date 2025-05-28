// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ImprintNoProgramInvalidDataError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.IMPRINT_NO_PROGRAM_INVALID_DATA;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ImprintNoProgramInvalidDataError;