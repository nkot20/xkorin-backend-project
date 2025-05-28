// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class OpenProgramsFetchFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.OPEN_PROGRAMS_FETCH_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = OpenProgramsFetchFailedError;
