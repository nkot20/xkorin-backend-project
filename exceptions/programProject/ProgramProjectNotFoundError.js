const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a requested program-project relationship is not found
 */
class ProgramProjectNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROGRAM_PROJECT_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProgramProjectNotFoundError;
