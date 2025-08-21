const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramSetupMissingDataError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_SETUP_MISSING_DATA);
  }
}

module.exports = ProgramSetupMissingDataError;