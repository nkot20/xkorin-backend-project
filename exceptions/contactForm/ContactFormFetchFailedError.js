const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ContactFormFetchFailedError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CONTACT_FORM_FETCH_FAILED;
    super(code, status, messages);
  }
}

module.exports = ContactFormFetchFailedError;
