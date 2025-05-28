// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a project cannot be created
 */
class ProjectCreationFailedError extends CustomError {
  constructor(isoCode = "en") {
    super(ERROR_CATALOG.PROJECT_CREATION_FAILED, isoCode);
  }
}

module.exports = ProjectCreationFailedError;
