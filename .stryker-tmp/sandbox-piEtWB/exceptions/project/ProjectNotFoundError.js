// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a requested project is not found
 */
class ProjectNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectNotFoundError;
