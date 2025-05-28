// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
class ExamCreationFailedError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.EXAM_CREATION_FAILED;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = ExamCreationFailedError;