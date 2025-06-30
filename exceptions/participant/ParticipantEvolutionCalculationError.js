const CustomError = require("../CustomError");

class ParticipantEvolutionCalculationError extends CustomError {
  constructor() {
    super("PARTICIPANT_EVOLUTION_CALCULATION_ERROR", 500);
  }

  getMessage(lang) {
    const messages = {
      fr: "Erreur lors du calcul des statistiques d'évolution des participants",
      en: "Error calculating participant evolution statistics",
    };
    return messages[lang] || messages.en;
  }
}

module.exports = ParticipantEvolutionCalculationError; 