// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a project cannot be found
 */
class ProjectNotFoundError extends CustomError {
  constructor(isoCode = "en") {
    super(ERROR_CATALOG.PROJECT_NOT_FOUND, isoCode);
  }
}

module.exports = ProjectNotFoundError;
