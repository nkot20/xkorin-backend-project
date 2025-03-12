const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class DuplicateParticipantError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.DUPLICATE_PARTICIPANT;
    super(code, status, messages[lang]);
  }
}

module.exports = DuplicateParticipantError;