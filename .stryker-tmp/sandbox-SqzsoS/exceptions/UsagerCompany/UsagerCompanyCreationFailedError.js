// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class UsagerCompanyCreationFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_COMPANY_CREATION_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  module.exports = UsagerCompanyCreationFailedError;