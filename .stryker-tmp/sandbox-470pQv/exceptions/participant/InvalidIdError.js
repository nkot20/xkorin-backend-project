// @ts-nocheck
const CustomError = require("../CustomError");


class InvalidIdError extends CustomError {
  constructor() {
    super("INVALID_ID", 400);
  }

  getMessage(lang = "fr") {
    const messages = {
      fr: "L'identifiant fourni est invalide ou mal formaté",
      en: "The provided ID is invalid or malformed",
    };
    return messages[lang] || messages.fr;
  }
}

module.exports = InvalidIdError;
