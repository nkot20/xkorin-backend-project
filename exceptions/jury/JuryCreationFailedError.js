const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryCreationFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryCreationFailedError;
