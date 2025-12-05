const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when user-organization relationship is not found
 */
class UserOrganizationNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_ORGANIZATION_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserOrganizationNotFoundError;
