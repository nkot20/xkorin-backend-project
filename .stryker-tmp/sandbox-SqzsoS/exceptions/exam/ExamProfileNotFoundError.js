// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
class ExamProfileNotFoundError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.EXAM_PROFILE_NOT_FOUND;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = ExamProfileNotFoundError;