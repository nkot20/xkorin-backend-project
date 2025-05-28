// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class ProgramCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.EXAM_CREATION_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramCreationFailedError; 