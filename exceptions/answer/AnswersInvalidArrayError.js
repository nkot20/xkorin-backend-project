const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class AnswersInvalidArrayError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.ANSWERS_INVALID_ARRAY;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = AnswersInvalidArrayError;