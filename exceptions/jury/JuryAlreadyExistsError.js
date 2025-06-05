const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryAlreadyExistsError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_ALREADY_EXISTS;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryAlreadyExistsError;
