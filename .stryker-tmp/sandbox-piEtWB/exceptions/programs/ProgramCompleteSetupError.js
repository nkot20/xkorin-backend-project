// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ProgramCompleteSetupError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROGRAM_COMPLETE_SETUP_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProgramCompleteSetupError;
