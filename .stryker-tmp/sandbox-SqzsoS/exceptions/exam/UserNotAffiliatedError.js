// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class UserNotAffiliatedError extends CustomError {
  constructor(customMessage = null) {
    const errorDetails = ERROR_CATALOG.USER_NOT_AFFILIATED;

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

module.exports = UserNotAffiliatedError;
