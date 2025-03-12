const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class CSVProcessingError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.CSV_PROCESSING_ERROR;
    super(code, status, messages[lang]);
  }
}

module.exports = CSVProcessingError;