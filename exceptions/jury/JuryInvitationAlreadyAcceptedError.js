const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryInvitationAlreadyAcceptedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_INVITATION_ALREADY_ACCEPTED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryInvitationAlreadyAcceptedError;
