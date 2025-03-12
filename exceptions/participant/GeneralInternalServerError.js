const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class GeneralInternalServerError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.GENERAL_INTERNAL_SERVER_ERROR;
    super(code, status, messages[lang]);
  }
}

module.exports = GeneralInternalServerError;