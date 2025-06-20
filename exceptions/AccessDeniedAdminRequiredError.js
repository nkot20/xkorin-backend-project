const CustomError = require("./CustomError");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

class AccessDeniedAdminRequiredError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ACCESS_DENIED_ADMIN_REQUIRED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AccessDeniedAdminRequiredError;
