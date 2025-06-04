const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminCreationFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminCreationFailedError;
