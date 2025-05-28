// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class NeedRangeCreationError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.NEED_RANGE_CREATION_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = NeedRangeCreationError;
