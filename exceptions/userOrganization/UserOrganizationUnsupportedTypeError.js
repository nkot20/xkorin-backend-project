const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when user type is not supported for organization update
 */
class UserOrganizationUnsupportedTypeError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_ORGANIZATION_UNSUPPORTED_TYPE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserOrganizationUnsupportedTypeError;
