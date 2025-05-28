// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a phase ID is invalid
 */
class InvalidPhaseIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_PHASE_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidPhaseIdError";
  }
}

module.exports = InvalidPhaseIdError;
