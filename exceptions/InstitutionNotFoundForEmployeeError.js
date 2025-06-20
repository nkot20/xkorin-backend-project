const CustomError = require("./CustomError");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

class InstitutionNotFoundForEmployeeError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INSTITUTION_NOT_FOUND_FOR_EMPLOYEE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InstitutionNotFoundForEmployeeError;
