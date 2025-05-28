// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ParticipantCreationFailedError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } =
      ERROR_CATALOG.PARTICIPANT_CREATION_FAILED;
    super(code, status, messages);
  }
}

module.exports = ParticipantCreationFailedError;
