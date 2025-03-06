const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class ParticipantAlreadyExistsError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.PARTICIPANT_ALREADY_EXISTS;
    super(code, status, messages);
  }
}

module.exports = ParticipantAlreadyExistsError;
