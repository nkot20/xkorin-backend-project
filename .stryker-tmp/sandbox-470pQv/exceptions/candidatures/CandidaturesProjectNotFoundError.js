// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaturesProjectNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.CANDIDATURES_PROJECT_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CandidaturesProjectNotFoundError;
