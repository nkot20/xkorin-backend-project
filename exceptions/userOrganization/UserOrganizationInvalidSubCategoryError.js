const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when provided subCategoryId is invalid
 */
class UserOrganizationInvalidSubCategoryError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.USER_ORGANIZATION_INVALID_SUBCATEGORY;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = UserOrganizationInvalidSubCategoryError;
