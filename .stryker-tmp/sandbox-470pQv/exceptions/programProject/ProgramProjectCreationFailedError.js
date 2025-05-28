// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when program-project relationship creation fails
 */
class ProgramProjectCreationFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROGRAM_PROJECT_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProgramProjectCreationFailedError;
