const axios = require('axios');
const KeycloakCreationFailedError = require('../exceptions/KeycloakCreationFailedError');
const KeycloakUserNotFoundError = require('../exceptions/KeycloakUserNotFoundError');
const KeycloakRoleAssignmentFailedError = require('../exceptions/KeycloakRoleAssignmentFailedError');
const KeycloakPasswordUpdateFailedError = require('../exceptions/KeycloakPasswordUpdateFailedError');
const KeycloakServiceUnavailableError = require('../exceptions/KeycloakServiceUnavailableError');
const logger = require('../logger');
const KeycloakUpdateError = require('../exceptions/KeycloakUpdateError');

class KeycloakService {
  constructor() {
    const { keycloak } = require('../config/config');
    this.baseUrl = keycloak.baseUrl;
    this.realm = keycloak.realm;
    this.clientId = keycloak.clientId;
    this.clientSecret = keycloak.clientSecret;
    this.adminClientId = keycloak.adminClientId;
    this.adminClientSecret = keycloak.adminClientSecret;
  }

  async getAdminAccessToken() {
    try {
      const tokenResponse = await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      return tokenResponse.data.access_token;
    } catch (error) {
      throw new KeycloakServiceUnavailableError();
    }
  }

  async createUserInKeycloak(email, password, adminAccessToken) {
    try {
      await axios.post(
        `${this.baseUrl}/admin/realms/${this.realm}/users`,
        {
          username: email.toLowerCase(),
          email: email.toLowerCase(),
          enabled: true,
          credentials: [{
            type: 'client_credentials',
            value: password,
            temporary: false
          }]
        },
        { headers: { 'Authorization': `Bearer ${adminAccessToken}`, 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      throw new KeycloakCreationFailedError();
    }
  }

  async findKeycloakUserByEmail(email, adminAccessToken) {
    try {
      const getUserResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/users?email=${encodeURIComponent(email.toLowerCase())}`,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}` } }
      );
      const user = getUserResponse.data.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (!user) {
        throw new KeycloakUserNotFoundError();
      }
      return user;
    } catch (error) {
      if (error instanceof KeycloakUserNotFoundError) throw error;
      throw new KeycloakServiceUnavailableError();
    }
  }

  async assignRolesToUser(userId, rolesToAssign, adminAccessToken) {
    try {
      const rolesResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/roles`,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}` } }
      );
      const roles = rolesResponse.data.filter(role => rolesToAssign.includes(role.name));

      await axios.post(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/role-mappings/realm`,
        roles,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}`, 'Content-Type': 'application/json' } }
      );

      return roles.map(r => r.name);
    } catch (error) {
      throw new KeycloakRoleAssignmentFailedError();
    }
  }

  async updatePasswordInKeycloak(email, newPassword) {
    try {
      const adminAccessToken = await this.getAdminAccessToken();
      const kcUser = await this.findKeycloakUserByEmail(email, adminAccessToken);
      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${kcUser.id}/reset-password`,
        {
          type: "client_credentials",
          temporary: false,
          value: newPassword
        },
        { headers: { 'Authorization': `Bearer ${adminAccessToken}`, 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      if (error instanceof KeycloakServiceUnavailableError || error instanceof KeycloakUserNotFoundError) throw error;
      throw new KeycloakPasswordUpdateFailedError();
    }
  }

  async deleteUserFromKeycloak(userId, adminAccessToken) {
    try {
      await axios.delete(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}`,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}` } }
      );
    } catch (error) {
      logger.error('Failed to delete user from Keycloak:', error.response?.data || error.message);
    }
  }

  async updateUserInKeycloak(keycloakId, dataKeycloak, adminAccessToken) {
    try {
      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}`,
        dataKeycloak,
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (error) {
      logger.error("Erreur lors de la mise à jour de l'utilisateur dans Keycloak :", error.response?.data || error.message);
      throw new KeycloakUpdateError();
    }
  }
}

module.exports = new KeycloakService();
