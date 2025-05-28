// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class PhaseAlreadyExistsError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PHASE_ALREADY_EXISTS;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = PhaseAlreadyExistsError;
