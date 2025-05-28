// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StandardFieldMissingTypeError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.STANDARD_FIELD_MISSING_TYPE;
    super(code, status, messages);
  }
}

module.exports = StandardFieldMissingTypeError;
