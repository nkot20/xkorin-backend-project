// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class UsagerNotFoundError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_NOT_FOUND;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = UsagerNotFoundError;