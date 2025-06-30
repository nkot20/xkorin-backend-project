const CustomError = require("../CustomError");

/**
 * Error thrown when activity sector data is corrupted or incomplete
 */
class ActivitySectorDataCorruptedError extends CustomError {
  constructor() {
    const code = "ACTIVITY_SECTOR_DATA_CORRUPTED";
    const status = 500;
    const messages = {
      fr: "Données de secteur d'activité corrompues ou incomplètes",
      en: "Activity sector data is corrupted or incomplete",
    };
    
    super(code, status, messages);
  }
}

module.exports = ActivitySectorDataCorruptedError; 