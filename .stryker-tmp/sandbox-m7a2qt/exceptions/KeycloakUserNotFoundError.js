// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class KeycloakUserNotFoundError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.KEYCLOAK_USER_NOT_FOUND;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = KeycloakUserNotFoundError;
