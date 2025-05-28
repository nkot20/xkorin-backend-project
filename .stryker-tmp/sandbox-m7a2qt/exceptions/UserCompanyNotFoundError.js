// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class UserCompanyNotFoundError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.USER_COMPANY_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = UserCompanyNotFoundError;
