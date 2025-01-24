const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class ProgramNotFoundError extends CustomError {
    constructor() {
      const errorDetails = ERROR_CATALOG.PROGRAM_NOT_FOUND;
      super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
  }
  
  module.exports = ProgramNotFoundError;