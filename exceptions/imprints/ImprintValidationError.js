const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ImprintValidationError extends CustomError {
  constructor(lang = "fr") {
    const errorDetails = ERROR_CATALOG.IMPRINT_VALIDATION_ERROR;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
    this.lang = lang;
  }

  getMessage() {
    return this.messages[this.lang] || this.messages["en"];
  }
}

module.exports = ImprintValidationError;
