// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramEligibilityCriteriaError extends CustomError {
  constructor() {
    const errorDetails =
      ERROR_CATALOG.PROGRAM_ELIGIBILITY_CRITERIA_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProgramEligibilityCriteriaError;
