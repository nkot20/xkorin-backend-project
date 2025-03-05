const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class ParticipantNotFoundError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.PARTICIPANT_NOT_FOUND;
    super(code, status, messages);
  }
}

module.exports = ParticipantNotFoundError;
