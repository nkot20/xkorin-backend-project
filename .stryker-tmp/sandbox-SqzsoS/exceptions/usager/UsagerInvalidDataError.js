// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class UsagerInvalidDataError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_INVALID_DATA;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = UsagerInvalidDataError;