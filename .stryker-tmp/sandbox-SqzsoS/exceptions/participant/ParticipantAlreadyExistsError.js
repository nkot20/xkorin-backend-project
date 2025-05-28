// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ParticipantAlreadyExistsError extends CustomError {
  constructor(lang = "en") {
    const { code, status, messages } = ERROR_CATALOG.PARTICIPANT_ALREADY_EXISTS;
    super(code, status, messages);
  }
}

module.exports = ParticipantAlreadyExistsError;
