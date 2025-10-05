const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramUpdateUnauthorizedError extends CustomError {
  constructor() {
    super(ERROR_CATALOG.PROGRAM_UPDATE_UNAUTHORIZED);
  }
}

module.exports = ProgramUpdateUnauthorizedError;