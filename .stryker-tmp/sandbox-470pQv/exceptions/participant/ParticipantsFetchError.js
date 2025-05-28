// @ts-nocheck
const CustomError = require("../CustomError");

class ParticipantsFetchError extends CustomError {
  constructor() {
    super("PARTICIPANTS_FETCH_FAILED", 500);
  }

  getMessage(lang = "fr") {
    const messages = {
      fr: "Une erreur est survenue lors de la récupération des participants",
      en: "An error occurred while fetching participants",
    };
    return messages[lang] || messages.fr;
  }
}

module.exports = ParticipantsFetchError;