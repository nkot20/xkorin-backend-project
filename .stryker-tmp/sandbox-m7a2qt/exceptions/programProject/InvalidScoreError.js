// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a score value is invalid
 */
class InvalidScoreError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_SCORE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidScoreError";
  }
}

module.exports = InvalidScoreError;
