// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class AuthUserNotConfirmedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.AUT_USER_NOTCONFIRMED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AuthUserNotConfirmedError;
