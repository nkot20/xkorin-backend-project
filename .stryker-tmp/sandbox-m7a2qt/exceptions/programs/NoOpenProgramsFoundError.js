// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class NoOpenProgramsFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.NO_OPEN_PROGRAMS_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = NoOpenProgramsFoundError;
