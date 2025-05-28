// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a program ID is invalid
 */
class InvalidProgramIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_PROGRAM_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidProgramIdError";
  }
}

module.exports = InvalidProgramIdError;
