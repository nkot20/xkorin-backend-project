const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ContactFormInvalidDataError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CONTACT_FORM_INVALID_DATA;
    super(code, status, messages);
  }
}

module.exports = ContactFormInvalidDataError;
