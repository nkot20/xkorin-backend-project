const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ContactFormCreationFailedError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CONTACT_FORM_CREATION_FAILED;
    super(code, status, messages);
  }
}

module.exports = ContactFormCreationFailedError;
