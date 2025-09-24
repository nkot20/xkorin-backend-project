const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InvalidStepIdError extends CustomError {
  constructor(lang = "en") {
    const details = ERROR_CATALOG.INVALID_STEP_ID;
    super(details.code, details.status, details.messages);
    this.lang = lang;
  }
  getMessage() {
    return this.messages[this.lang] || this.messages["en"];
  }
}

module.exports = InvalidStepIdError;
