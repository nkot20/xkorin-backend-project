const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InvalidParticipantDataError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.INVALID_PARTICIPANT_DATA;
    super(code, status, messages[lang]);
  }
}

module.exports = InvalidParticipantDataError;