const CustomError = require("../CustomError");

/**
 * Error thrown when fetching activity sectors by program fails
 */
class ActivitySectorsByProgramFetchFailedError extends CustomError {
  constructor() {
    const code = "ACTIVITY_SECTORS_BY_PROGRAM_FETCH_FAILED";
    const status = 500;
    const messages = {
      fr: "Erreur lors de la récupération des secteurs d'activité du programme",
      en: "Error fetching activity sectors for program",
    };
    
    super(code, status, messages);
  }
}

module.exports = ActivitySectorsByProgramFetchFailedError; 