// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when project deletion fails
 */
class ProjectDeleteFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_DELETE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectDeleteFailedError;
