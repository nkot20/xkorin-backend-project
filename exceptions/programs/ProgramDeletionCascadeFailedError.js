const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when cascade deletion of program-related data fails
 */
class ProgramDeletionCascadeFailedError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.PROGRAM_DELETION_CASCADE_FAILED;
    super(errorInfo.code, errorInfo.status, errorInfo.messages);
  }
}

module.exports = ProgramDeletionCascadeFailedError;