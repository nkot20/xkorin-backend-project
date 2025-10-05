const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminAccountInactiveError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_ACCOUNT_INACTIVE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminAccountInactiveError;
