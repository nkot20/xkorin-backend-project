const CustomError = require("../../exceptions/CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class InstitutionAlreadyExistsError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INSTITUTION_ALREADY_EXISTS;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InstitutionAlreadyExistsError;
