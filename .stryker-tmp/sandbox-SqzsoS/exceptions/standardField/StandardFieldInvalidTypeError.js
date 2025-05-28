// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StandardFieldInvalidTypeError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.STANDARD_FIELD_INVALID_TYPE;
    super(code, status, messages);
  }
}

module.exports = StandardFieldInvalidTypeError;
