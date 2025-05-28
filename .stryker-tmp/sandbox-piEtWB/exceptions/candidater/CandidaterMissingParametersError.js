// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterMissingParametersError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.CANDIDATER_MISSING_PARAMETERS;
    super(code, status, messages);
  }
}

module.exports = CandidaterMissingParametersError;
