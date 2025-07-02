const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryRequiredFieldsMissingError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_REQUIRED_FIELDS_MISSING;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryRequiredFieldsMissingError;
