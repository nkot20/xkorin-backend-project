// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaturesNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.CANDIDATURES_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CandidaturesNotFoundError;
