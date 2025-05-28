// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class ProgramAlreadyExistsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROGRAM_ALREADY_EXISTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramAlreadyExistsError; 