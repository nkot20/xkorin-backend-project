// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when project creation fails
 */
class ProjectCreationFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectCreationFailedError;
