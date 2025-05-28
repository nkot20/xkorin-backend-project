// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class KeycloakCreationFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.KEYCLOAK_CREATION_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = KeycloakCreationFailedError;
