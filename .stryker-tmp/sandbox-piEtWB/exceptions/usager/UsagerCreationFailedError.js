// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class UsagerCreationFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_CREATION_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = UsagerCreationFailedError;