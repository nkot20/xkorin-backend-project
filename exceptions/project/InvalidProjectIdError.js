const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when project ID format is invalid
 */
class InvalidProjectIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_PROJECT_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InvalidProjectIdError;

