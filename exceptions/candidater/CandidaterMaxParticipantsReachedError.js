const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterMaxParticipantsReachedError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.CANDIDATER_MAX_PARTICIPANTS_REACHED;
    super(errorInfo.code, errorInfo.status, errorInfo.messages);
  }
}

module.exports = CandidaterMaxParticipantsReachedError;
