// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InvalidCSVFormatError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = ERROR_CATALOG.INVALID_CSV_FORMAT;
    super(code, status, messages);
  }
}

module.exports = InvalidCSVFormatError;
