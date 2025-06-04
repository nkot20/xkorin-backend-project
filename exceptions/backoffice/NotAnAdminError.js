const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class NotAnAdminError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.NOT_AN_ADMIN;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = NotAnAdminError;
