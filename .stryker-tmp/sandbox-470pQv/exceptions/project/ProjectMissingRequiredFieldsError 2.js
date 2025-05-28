// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when required fields are missing in a project update request
 */
class ProjectMissingRequiredFieldsError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_MISSING_REQUIRED_FIELDS;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectMissingRequiredFieldsError;
