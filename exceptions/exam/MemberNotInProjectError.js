const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a member does not belong to the project for individual evaluation
 */
class MemberNotInProjectError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.MEMBER_NOT_IN_PROJECT;
    super(errorInfo.code, errorInfo.status);
  }
}

module.exports = MemberNotInProjectError;
