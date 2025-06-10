const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class PreselectionFetchError extends CustomError {
  constructor(programId, originalError) {
    super(
      `Error fetching preselected candidates for program ${programId}: ${originalError.message}`,
      500,
      "PRESELECTION_FETCH_ERROR"
    );
    this.programId = programId;
    this.originalError = originalError;
  }
}

module.exports = PreselectionFetchError; 