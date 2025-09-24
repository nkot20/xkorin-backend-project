const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InvalidInstitutionIdError extends CustomError {
  constructor(lang = "en") {
    const errorDetails = ERROR_CATALOG.INVALID_INSTITUTION_ID;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.lang = lang;
  }
  getMessage() {
    return this.messages[this.lang] || this.messages["en"];
  }
}

module.exports = InvalidInstitutionIdError;
