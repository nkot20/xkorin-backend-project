// exceptions/ProfileDatabaseError.js
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProfileDatabaseError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROFILE_DATABASE_ERROR;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProfileDatabaseError;
