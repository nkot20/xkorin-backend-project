// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class DuplicateInBatchError extends CustomError {
  constructor(duplicateEmails, lang = "en") {
      const { code, status, messages } = errorCatalog.DUPLICATE_IN_BATCH;
      super(code, status, `${messages[lang]}: ${duplicateEmails.join(', ')}`);
  }
}

module.exports = DuplicateInBatchError;