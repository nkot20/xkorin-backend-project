const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryNotFoundError;
