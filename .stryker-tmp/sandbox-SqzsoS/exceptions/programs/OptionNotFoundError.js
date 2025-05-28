// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class OptionNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.OPTION_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = OptionNotFoundError;
