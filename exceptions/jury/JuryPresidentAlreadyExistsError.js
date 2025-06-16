const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class JuryPresidentAlreadyExistsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.JURY_PRESIDENT_ALREADY_EXISTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = JuryPresidentAlreadyExistsError; 