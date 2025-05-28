// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AnswerValidationFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ANSWER_VALIDATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AnswerValidationFailedError;
