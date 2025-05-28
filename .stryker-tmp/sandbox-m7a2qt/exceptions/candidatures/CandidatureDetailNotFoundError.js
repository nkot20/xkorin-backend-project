// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidatureDetailNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.CANDIDATURE_DETAIL_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CandidatureDetailNotFoundError;
