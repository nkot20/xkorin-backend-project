// @ts-nocheck
const CustomError = require("../CustomError");

/**
 * Error thrown when a requested program-project relationship is not found
 */
class ProgramProjectNotFoundError extends CustomError {
  constructor() {
    super("PROGRAM_PROJECT_NOT_FOUND", 404, {
      en: "Program-Project association not found",
      fr: "Association Programme-Projet non trouvée"
    });
  }
}

module.exports = ProgramProjectNotFoundError;
