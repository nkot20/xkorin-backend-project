// @ts-nocheck
const CustomError = require('./CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');

class KeycloakRoleAssignmentFailedError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.KEYCLOAK_ROLE_ASSIGNMENT_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = KeycloakRoleAssignmentFailedError;
