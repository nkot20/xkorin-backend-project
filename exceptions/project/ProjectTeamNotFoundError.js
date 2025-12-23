const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when no team members are found for a project
 */
class ProjectTeamNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.PROJECT_TEAM_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = ProjectTeamNotFoundError;
