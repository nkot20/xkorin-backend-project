// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class MaxEvaluationsReachedError extends CustomError {
  constructor(customMessage = null) {
    const errorDetails = ERROR_CATALOG.MAX_EVALUATIONS_REACHED;

    if (customMessage) {
      const messages = {
        ...errorDetails.messages,
        fr: customMessage,
        en: customMessage,
      };
      super(errorDetails.code, errorDetails.status, messages);
    } else {
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
}

module.exports = MaxEvaluationsReachedError;
