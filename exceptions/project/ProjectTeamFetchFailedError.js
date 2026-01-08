const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when fetching project team members fails
 */
class ProjectTeamFetchFailedError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_TEAM_FETCH_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectTeamFetchFailedError;











