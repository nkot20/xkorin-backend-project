// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StepIdRequiredError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.STEP_ID_REQUIRED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = StepIdRequiredError;
