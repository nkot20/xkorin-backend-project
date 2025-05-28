// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');

class InstitutionFetchError extends CustomError {
  constructor() {
    const errorDetails = ERROR_CATALOG.INSTITUTION_FETCH_FAILED;
    super(errorDetails.code, errorDetails.status, errorDetails.messages);
  }
}

module.exports = InstitutionFetchError;