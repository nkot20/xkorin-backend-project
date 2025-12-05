const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when user-organization relationship update fails
 */
class UserOrganizationRelationUpdateFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_ORGANIZATION_RELATION_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserOrganizationRelationUpdateFailedError;
