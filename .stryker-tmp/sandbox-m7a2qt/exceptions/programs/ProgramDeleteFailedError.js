// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class ProgramDeleteFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROGRAM_DELETE_FAILED; 
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramDeleteFailedError; 