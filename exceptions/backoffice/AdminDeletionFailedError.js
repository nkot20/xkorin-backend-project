const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class AdminDeletionFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.ADMIN_DELETION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = AdminDeletionFailedError;
