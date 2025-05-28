// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaturesSchemaError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.CANDIDATURES_SCHEMA_ERROR;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CandidaturesSchemaError;
