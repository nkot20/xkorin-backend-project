const CustomError = require("../CustomError");

class ParticipantEvolutionDataCorruptedError extends CustomError {
  constructor() {
    super("PARTICIPANT_EVOLUTION_DATA_CORRUPTED", 500);
  }

  getMessage(lang) {
    const messages = {
      fr: "Les données d'évolution des participants sont corrompues ou invalides",
      en: "Participant evolution data is corrupted or invalid",
    };
    return messages[lang] || messages.en;
  }
}

module.exports = ParticipantEvolutionDataCorruptedError; 