const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryUpdateFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryUpdateFailedError;
