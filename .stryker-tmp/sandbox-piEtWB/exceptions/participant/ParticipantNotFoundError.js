// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ParticipantNotFoundError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = ERROR_CATALOG.PARTICIPANT_NOT_FOUND;
    super(code, status, messages);
  }
}

module.exports = ParticipantNotFoundError;
