const CustomError = require("../CustomError");

class ParticipantEvolutionFetchFailedError extends CustomError {
  constructor() {
    super("PARTICIPANT_EVOLUTION_FETCH_FAILED", 500);
  }

  getMessage(lang) {
    const messages = {
      fr: "Échec de la récupération des données d'évolution des participants",
      en: "Failed to fetch participant evolution data",
    };
    return messages[lang] || messages.en;
  }
}

module.exports = ParticipantEvolutionFetchFailedError; 