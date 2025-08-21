const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramSetupInvalidDatesError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_SETUP_INVALID_DATES);
  }
}

module.exports = ProgramSetupInvalidDatesError;