// @ts-nocheck
const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ActivitySectorFetchFailedError extends CustomError {
  constructor() {
    const { code, status, messages } =
      ERROR_CATALOG.ACTIVITY_SECTOR_FETCH_FAILED;
    super(code, status, messages);
  }
}

module.exports = ActivitySectorFetchFailedError;
