const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a CorporateProject is not found
 */
class CorporateProjectNotFoundError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.CORPORATE_PROJECT_NOT_FOUND;
    super(errorInfo.code, errorInfo.status);
  }
}

module.exports = CorporateProjectNotFoundError;
