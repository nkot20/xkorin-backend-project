const CustomError = require("../CustomError");

/**
 * Error thrown when no program projects are found for a program
 */
class ProgramProjectsNotFoundError extends CustomError {
  constructor() {
    const code = "PROGRAM_PROJECTS_NOT_FOUND";
    const status = 404;
    const messages = {
      fr: "Aucun projet trouvé pour ce programme",
      en: "No projects found for this program",
    };
    
    super(code, status, messages);
  }
}

module.exports = ProgramProjectsNotFoundError; 