const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class JuryInvitationNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.JURY_INVITATION_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = JuryInvitationNotFoundError;
