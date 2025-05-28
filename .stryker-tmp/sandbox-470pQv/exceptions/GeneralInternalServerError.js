// @ts-nocheck
const CustomError = require("./CustomError");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

class GeneralInternalServerError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.GENERAL_INTERNAL_SERVER;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = GeneralInternalServerError;
