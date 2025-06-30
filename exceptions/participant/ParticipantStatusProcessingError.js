const CustomError = require("../CustomError");

class ParticipantStatusProcessingError extends CustomError {
  constructor() {
    super("PARTICIPANT_STATUS_PROCESSING_ERROR", 500);
  }

  getMessage(lang) {
    const messages = {
      fr: "Erreur lors du traitement des statuts des participants",
      en: "Error processing participant statuses",
    };
    return messages[lang] || messages.en;
  }
}

module.exports = ParticipantStatusProcessingError; 