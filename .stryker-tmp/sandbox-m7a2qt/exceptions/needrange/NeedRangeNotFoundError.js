// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class NeedRangeNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.NEED_RANGE_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = NeedRangeNotFoundError;
