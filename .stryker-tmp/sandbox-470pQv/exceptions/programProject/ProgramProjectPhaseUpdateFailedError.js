// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when program-project phase status update fails
 */
class ProgramProjectPhaseUpdateFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROGRAM_PROJECT_PHASE_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProgramProjectPhaseUpdateFailedError;
