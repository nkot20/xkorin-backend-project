// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when attempting to delete the default certificate template
 */
class DefaultTemplateDeleteError extends CustomError {
  constructor(isoCode = "en") {
    super(ERROR_CATALOG.DEFAULT_TEMPLATE_DELETE_ERROR, isoCode);
  }
}

module.exports = DefaultTemplateDeleteError;
