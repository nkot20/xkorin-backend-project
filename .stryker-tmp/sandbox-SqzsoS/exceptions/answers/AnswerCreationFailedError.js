// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class AnswerCreationFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.ANSWER_CREATION_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = AnswerCreationFailedError;