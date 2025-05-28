// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterUnauthorizedProjectError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.CANDIDATER_UNAUTHORIZED_PROJECT;
    super(code, status, messages);
  }
}

module.exports = CandidaterUnauthorizedProjectError;
