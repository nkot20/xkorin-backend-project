// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StandardFieldMissingDescriptionError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.STANDARD_FIELD_MISSING_DESCRIPTION;
    super(code, status, messages);
  }
}

module.exports = StandardFieldMissingDescriptionError;
