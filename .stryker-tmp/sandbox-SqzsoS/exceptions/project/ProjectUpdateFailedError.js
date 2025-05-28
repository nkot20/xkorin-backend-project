// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when project update fails
 */
class ProjectUpdateFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectUpdateFailedError;
