// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterCreationFailedError extends CustomError {
  constructor(originalError = null) {
    const { code, status, messages } = ERROR_CATALOG.CANDIDATER_CREATION_FAILED;
    super(code, status, messages);
    this.originalError = originalError;
  }
}

module.exports = CandidaterCreationFailedError;
