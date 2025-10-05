const CustomError = require("../../exceptions/CustomError");
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CompanyAlreadyExistsError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.COMPANY_ALREADY_EXISTS;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = CompanyAlreadyExistsError;
