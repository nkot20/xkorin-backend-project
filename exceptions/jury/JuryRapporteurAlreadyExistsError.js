const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class JuryRapporteurAlreadyExistsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.JURY_RAPPORTEUR_ALREADY_EXISTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = JuryRapporteurAlreadyExistsError; 