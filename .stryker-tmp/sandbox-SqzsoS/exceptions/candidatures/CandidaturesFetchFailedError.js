// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaturesFetchFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.CANDIDATURES_FETCH_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CandidaturesFetchFailedError;
