// @ts-nocheck
const CustomError = require("../CustomError");

class ProgramServiceUnavailableError extends CustomError {
  constructor() {
    super("PROGRAM_SERVICE_UNAVAILABLE", 503);
  }

  getMessage(lang = "fr") {
    const messages = {
      fr: "Le service de programmes est temporairement indisponible",
      en: "Program service is temporarily unavailable",
    };
    return messages[lang] || messages.fr;
  }
}

module.exports = ProgramServiceUnavailableError;