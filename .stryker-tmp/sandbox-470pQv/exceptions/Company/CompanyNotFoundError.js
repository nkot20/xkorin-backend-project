// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class CompanyNotFoundError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.COMPANY_NOT_FOUND;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = CompanyNotFoundError;