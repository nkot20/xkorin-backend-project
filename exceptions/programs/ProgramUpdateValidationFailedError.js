const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramUpdateValidationFailedError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_UPDATE_VALIDATION_FAILED);
  }
}

module.exports = ProgramUpdateValidationFailedError;