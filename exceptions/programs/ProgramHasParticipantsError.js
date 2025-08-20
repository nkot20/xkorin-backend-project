const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when trying to delete a program that has participants or projects
 */
class ProgramHasParticipantsError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.PROGRAM_HAS_PARTICIPANTS;
    super(errorInfo.code, errorInfo.status, errorInfo.messages);
  }
}

module.exports = ProgramHasParticipantsError;