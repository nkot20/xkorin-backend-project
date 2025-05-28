// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class KeycloakServiceUnavailableError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.KEYCLOAK_SERVICE_UNAVAILABLE;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = KeycloakServiceUnavailableError;
