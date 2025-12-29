const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when a member already has an individual evaluation for a group exam
 */
class IndividualExamAlreadyExistsError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.INDIVIDUAL_EXAM_ALREADY_EXISTS;
    super(errorInfo.code, errorInfo.status);
  }
}

module.exports = IndividualExamAlreadyExistsError;
