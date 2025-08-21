const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramUpdateConflictError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_UPDATE_CONFLICT);
  }
}

module.exports = ProgramUpdateConflictError;