const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthInvalidTokenError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUTH_INVALID_EMAIL;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = AuthInvalidTokenError;
  