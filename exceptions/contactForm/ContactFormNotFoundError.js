const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ContactFormNotFoundError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CONTACT_FORM_NOT_FOUND;
    super(code, status, messages);
  }
}

module.exports = ContactFormNotFoundError;
