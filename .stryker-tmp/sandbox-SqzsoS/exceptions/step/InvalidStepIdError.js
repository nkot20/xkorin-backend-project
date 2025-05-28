// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a step ID is invalid
 */
class InvalidStepIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_STEP_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidStepIdError";
  }
}

module.exports = InvalidStepIdError;
