// @ts-nocheck

const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class ExamStateError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.EXAM_STATE_ERROR;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = ExamStateError;