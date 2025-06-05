const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminSignInFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_SIGNIN_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminSignInFailedError;
