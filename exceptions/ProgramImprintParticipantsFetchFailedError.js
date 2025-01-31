const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProgramImprintParticipantsFetchFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROGRAM_PARTICIPANTS_FETCH_FAILED; // Assurez-vous que cette entrée existe dans errorCatalog
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProgramImprintParticipantsFetchFailedError; 