const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when organization update fails
 */
class UserOrganizationOrgUpdateFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_ORGANIZATION_ORG_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserOrganizationOrgUpdateFailedError;
