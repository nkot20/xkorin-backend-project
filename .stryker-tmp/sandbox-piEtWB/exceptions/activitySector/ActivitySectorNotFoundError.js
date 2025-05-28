// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ActivitySectorNotFoundError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.ACTIVITY_SECTOR_NOT_FOUND;
    super(code, status, messages);
  }
}

module.exports = ActivitySectorNotFoundError;
