const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryUserPhoneConflictError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_USER_PHONE_CONFLICT;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryUserPhoneConflictError;
