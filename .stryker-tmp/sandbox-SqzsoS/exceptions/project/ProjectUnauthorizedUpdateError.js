// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a user attempts to update a project they don't own
 */
class ProjectUnauthorizedUpdateError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_UNAUTHORIZED_UPDATE;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectUnauthorizedUpdateError;
