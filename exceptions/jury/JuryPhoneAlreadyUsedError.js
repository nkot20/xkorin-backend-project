const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryPhoneAlreadyUsedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_PHONE_ALREADY_USED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryPhoneAlreadyUsedError;
