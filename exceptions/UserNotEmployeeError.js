const CustomError = require("./CustomError");
const { ERROR_CATALOG } = require("../utils/errorCatalog");

class UserNotEmployeeError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_NOT_EMPLOYEE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserNotEmployeeError;
