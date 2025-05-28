// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a step is not found
 */
class StepNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.STEP_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "StepNotFoundError";
  }
}

module.exports = StepNotFoundError;
