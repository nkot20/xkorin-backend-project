const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminAccessDeniedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_ACCESS_DENIED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminAccessDeniedError;
