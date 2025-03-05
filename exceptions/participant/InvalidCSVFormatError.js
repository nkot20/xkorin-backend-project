const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InvalidCSVFormatError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.INVALID_CSV_FORMAT;
    super(code, status, messages);
  }
}

module.exports = InvalidCSVFormatError;
