// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class ProfileCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.PROFIL_CREATION_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = ProfileCreationFailedError;
