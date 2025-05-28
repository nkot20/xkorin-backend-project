// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class UsagerCompanyDeleteFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_COMPANY_DELETE_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = UsagerCompanyDeleteFailedError;