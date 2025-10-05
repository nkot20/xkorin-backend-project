const CustomError = require("../CustomError");

/**
 * Error thrown when a program is not found
 */
class ProgramNotFoundError extends CustomError {
  constructor() {
    const code = "PROGRAM_NOT_FOUND";
    const status = 404;
    const messages = {
      fr: "Programme non trouvé",
      en: "Program not found",
    };
    
    super(code, status, messages);
  }
}

module.exports = ProgramNotFoundError; 