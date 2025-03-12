const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InstitutionNotFoundError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.INSTITUTION_NOT_FOUND;
    super(code, status, messages[lang]);
  }
}

module.exports = InstitutionNotFoundError;