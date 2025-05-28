// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProfileUnauthorizedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROFILE_UNAUTHORIZED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProfileUnauthorizedError;
