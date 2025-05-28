// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class KeycloakPasswordUpdateFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.KEYCLOAK_PASSWORD_UPDATE_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = KeycloakPasswordUpdateFailedError;