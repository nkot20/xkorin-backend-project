const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramSetupModificationFailedError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_SETUP_MODIFICATION_FAILED);
  }
}

module.exports = ProgramSetupModificationFailedError;