// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when an exam ID is invalid
 */
class InvalidExamIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_EXAM_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.name = "InvalidExamIdError";
  }
}

module.exports = InvalidExamIdError;
