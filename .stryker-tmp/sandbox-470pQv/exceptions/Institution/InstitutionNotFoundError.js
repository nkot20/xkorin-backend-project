// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class InstitutionNotFoundError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INSTITUTION_NOT_FOUND;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InstitutionNotFoundError;