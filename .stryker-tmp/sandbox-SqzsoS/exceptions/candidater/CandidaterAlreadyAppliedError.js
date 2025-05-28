// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterAlreadyAppliedError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CANDIDATER_ALREADY_APPLIED;
    super(code, status, messages);
  }
}

module.exports = CandidaterAlreadyAppliedError;
