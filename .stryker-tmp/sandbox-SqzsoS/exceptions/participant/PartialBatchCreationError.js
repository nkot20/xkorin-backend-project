// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class PartialBatchCreationError extends CustomError {
  constructor(successCount, errorCount, lang = "en") {
      const { code, status, messages } = errorCatalog.PARTIAL_BATCH_CREATION;
      super(code, status, `${messages[lang]} (Success: ${successCount}, Errors: ${errorCount})`);
  }
}

module.exports = PartialBatchCreationError;