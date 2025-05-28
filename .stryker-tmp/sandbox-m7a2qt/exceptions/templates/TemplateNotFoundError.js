// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a certificate template cannot be found
 */
class TemplateNotFoundError extends CustomError {
  constructor(isoCode = "en") {
    super(ERROR_CATALOG.TEMPLATE_NOT_FOUND, isoCode);
  }
}

module.exports = TemplateNotFoundError;
