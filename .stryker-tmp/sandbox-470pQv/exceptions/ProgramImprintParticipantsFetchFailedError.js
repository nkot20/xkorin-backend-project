// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProgramImprintParticipantsFetchFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROGRAM_PARTICIPANTS_FETCH_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramImprintParticipantsFetchFailedError; 