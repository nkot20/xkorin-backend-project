const CustomError = require("./CustomError");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

/**
 * Error thrown when program ID format is invalid
 */
class InvalidProgramIdFormatError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.INVALID_PROGRAM_ID_FORMAT;
    super(errorInfo.code, errorInfo.status, errorInfo.messages);
  }
}

module.exports = InvalidProgramIdFormatError;