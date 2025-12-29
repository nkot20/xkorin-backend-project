const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

/**
 * Error thrown when the parent group exam is not found for individual evaluation
 */
class ParentExamNotFoundError extends CustomError {
  constructor() {
    const errorInfo = ERROR_CATALOG.PARENT_EXAM_NOT_FOUND;
    super(errorInfo.code, errorInfo.status);
  }
}

module.exports = ParentExamNotFoundError;
