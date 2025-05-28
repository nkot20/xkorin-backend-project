// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterCriteriaNotMetError extends CustomError {
  constructor(validationErrors = []) {
    const { code, status, messages } =
      ERROR_CATALOG.CANDIDATER_CRITERIA_NOT_MET;
    super(code, status, messages);
    this.validationErrors = validationErrors;
  }
}

module.exports = CandidaterCriteriaNotMetError;
