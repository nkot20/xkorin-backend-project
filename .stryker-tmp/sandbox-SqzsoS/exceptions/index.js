// @ts-nocheck
// Participant exceptions
const ParticipantNotFoundError = require("./participant/ParticipantNotFoundError");
const ParticipantCreationFailedError = require("./participant/ParticipantCreationFailedError");
const ParticipantAlreadyExistsError = require("./participant/ParticipantAlreadyExistsError");
const InvalidCSVFormatError = require("./participant/InvalidCSVFormatError");
const InvalidStatusTransitionError = require("./participant/InvalidStatusTransitionError");

// Candidater exceptions
const candidaterExceptions = require("./candidater");

module.exports = {
  // Participant exceptions
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError,

  // Candidater exceptions
  ...candidaterExceptions,
};
