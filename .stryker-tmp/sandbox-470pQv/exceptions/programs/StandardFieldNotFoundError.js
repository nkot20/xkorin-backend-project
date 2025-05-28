// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StandardFieldNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.STANDARD_FIELD_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = StandardFieldNotFoundError;
