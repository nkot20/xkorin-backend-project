const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class PreselectedCandidatesNotFoundError extends CustomError {
  constructor(programId) {
    super(
      `No preselected candidates found for program ${programId}`,
      404,
      "PRESELECTED_CANDIDATES_NOT_FOUND"
    );
    this.programId = programId;
  }
}

module.exports = PreselectedCandidatesNotFoundError; 