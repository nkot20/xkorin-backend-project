// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterProgramClosedError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CANDIDATER_PROGRAM_CLOSED;
    super(code, status, messages);
  }
}

module.exports = CandidaterProgramClosedError;
