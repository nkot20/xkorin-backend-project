const CustomError = require("../CustomError");

/**
 * Error thrown when program ID format is invalid
 */
class InvalidProgramIdError extends CustomError {
  constructor() {
    const code = "INVALID_PROGRAM_ID";
    const status = 400;
    const messages = {
      fr: "Format d'ID de programme invalide",
      en: "Invalid program ID format",
    };
    
    super(code, status, messages);
  }
}

module.exports = InvalidProgramIdError; 