const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class MissingAdminIdError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.MISSING_ADMIN_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = MissingAdminIdError;
