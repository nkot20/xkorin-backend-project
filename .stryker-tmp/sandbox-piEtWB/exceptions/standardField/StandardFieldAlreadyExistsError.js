// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class StandardFieldAlreadyExistsError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.STANDARD_FIELD_ALREADY_EXISTS;
    super(code, status, messages);
  }
}

module.exports = StandardFieldAlreadyExistsError;
