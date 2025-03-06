const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class ParticipantCreationFailedError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = errorCatalog.PARTICIPANT_CREATION_FAILED;
    super(code, status, messages);
  }
}

module.exports = ParticipantCreationFailedError;
