const JuryNotFoundError = require("./JuryNotFoundError");
const JuryCreationFailedError = require("./JuryCreationFailedError");
const JuryUpdateFailedError = require("./JuryUpdateFailedError");
const JuryAlreadyExistsError = require("./JuryAlreadyExistsError");
const JuryInvitationNotFoundError = require("./JuryInvitationNotFoundError");
const JuryInvitationAlreadyAcceptedError = require("./JuryInvitationAlreadyAcceptedError");
const JuryRequiredFieldsMissingError = require("./JuryRequiredFieldsMissingError");
const JuryPhoneAlreadyUsedError = require("./JuryPhoneAlreadyUsedError");
const JuryUserPhoneConflictError = require("./JuryUserPhoneConflictError");

module.exports = {
  JuryNotFoundError,
  JuryCreationFailedError,
  JuryUpdateFailedError,
  JuryAlreadyExistsError,
  JuryInvitationNotFoundError,
  JuryInvitationAlreadyAcceptedError,
  JuryRequiredFieldsMissingError,
  JuryPhoneAlreadyUsedError,
  JuryUserPhoneConflictError,
};
