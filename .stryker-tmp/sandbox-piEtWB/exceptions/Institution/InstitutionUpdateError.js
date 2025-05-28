// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class InstitutionUpdateError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INSTITUTION_UPDATE_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InstitutionUpdateError;