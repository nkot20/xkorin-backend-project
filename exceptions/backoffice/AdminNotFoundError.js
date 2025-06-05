const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminNotFoundError;
