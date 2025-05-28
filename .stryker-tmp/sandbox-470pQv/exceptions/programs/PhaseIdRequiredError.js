// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class PhaseIdRequiredError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PHASE_ID_REQUIRED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = PhaseIdRequiredError;
