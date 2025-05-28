// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProfileUpdateFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROFIL_UPDATE_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProfileUpdateFailedError;
