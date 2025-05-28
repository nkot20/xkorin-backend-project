// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a phase is not found
 */
class PhaseNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PHASE_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "PhaseNotFoundError";
  }
}

module.exports = PhaseNotFoundError;
