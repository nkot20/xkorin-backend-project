const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InvalidProgramDatesError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.INVALID_PROGRAM_DATES;
    super(errorInfo.code, errorInfo.status, errorInfo.messages);
  }
}

module.exports = InvalidProgramDatesError;
