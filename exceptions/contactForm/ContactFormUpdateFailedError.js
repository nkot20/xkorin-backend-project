const CustomError = require("../CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class ContactFormUpdateFailedError extends CustomError {
  constructor() {
    const { code, status, messages } = ERROR_CATALOG.CONTACT_FORM_UPDATE_FAILED;
    super(code, status, messages);
  }
}

module.exports = ContactFormUpdateFailedError;
