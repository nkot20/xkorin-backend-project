// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StepPhaseMismatchError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.STEP_PHASE_MISMATCH;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = StepPhaseMismatchError;
