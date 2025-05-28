// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InstitutionNotFoundError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = ERROR_CATALOG.INSTITUTION_NOT_FOUND;
    super(code, status, messages[lang]);
  }
}

module.exports = InstitutionNotFoundError;