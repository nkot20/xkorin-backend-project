const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InvalidAdminDataError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INVALID_ADMIN_DATA;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InvalidAdminDataError;
