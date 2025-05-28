// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when an index type is invalid
 */
class InvalidIndexTypeError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_INDEX_TYPE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidIndexTypeError";
  }
}

module.exports = InvalidIndexTypeError;
