// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class UsagerFetchFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.USAGER_FETCH_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = UsagerFetchFailedError;