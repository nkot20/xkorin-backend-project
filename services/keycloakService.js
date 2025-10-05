const axios = require("axios");
const KeycloakCreationFailedError = require("../exceptions/KeycloakCreationFailedError");
const KeycloakUserNotFoundError = require("../exceptions/KeycloakUserNotFoundError");
const KeycloakRoleAssignmentFailedError = require("../exceptions/KeycloakRoleAssignmentFailedError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const logger = require("../logger");
const KeycloakUpdateError = require("../exceptions/KeycloakUpdateError");
const AuthInvalidCredentialsError = require("../exceptions/AuthInvalidCredentialsError");

class KeycloakService {
  constructor() {
    const { keycloak } = require("../config/config");
    this.baseUrl = keycloak.baseUrl;
    this.realm = keycloak.realm;
    this.clientId = keycloak.clientId;
    this.clientSecret = keycloak.clientSecret;
    this.adminClientId = keycloak.adminClientId;
    this.adminClientSecret = keycloak.adminClientSecret;
  }

  // Verify Information (old Password)
  async authenticateUser(email, password) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "password",
          client_id: this.clientId,
          client_secret: this.clientSecret,
          username: email,
          password: password,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      logger.info(`User ${email} authenticated successfully.`);
      return response.data;
    } catch (error) {
      logger.error("Invalid credentials provided:", error);
      throw new AuthInvalidCredentialsError();
    }
  }

  async getAdminAccessToken() {
    try {
      // Try with master realm admin first (most reliable for user management)
      let tokenResponse;
      try {
        logger.info("Trying with master realm admin user");
        tokenResponse = await axios.post(
          `${this.baseUrl}/realms/master/protocol/openid-connect/token`,
          new URLSearchParams({
            grant_type: "password",
            client_id: "admin-cli",
            username: process.env.KEYCLOAK_ADMIN_USERNAME || "admin",
            password: process.env.KEYCLOAK_ADMIN_PASSWORD || "admin",
          }),
          { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );
        logger.info("Access token obtained with master realm admin");
      } catch (masterError) {
        logger.warn(
          "Failed to get token with master admin:",
          masterError.response?.data || masterError.message
        );

        // Try with admin client second
        try {
          logger.info("Trying with realm admin client");
          tokenResponse = await axios.post(
            `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
            new URLSearchParams({
              grant_type: "client_credentials",
              client_id: this.adminClientId,
              client_secret: this.adminClientSecret,
            }),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
          );
          logger.info("Admin access token obtained with realm admin client");
        } catch (adminError) {
          logger.warn(
            "Failed to get admin token with admin client:",
            adminError.response?.data || adminError.message
          );

          // Fallback to main client if admin client fails
          logger.info("Falling back to main client");
          tokenResponse = await axios.post(
            `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
            new URLSearchParams({
              grant_type: "client_credentials",
              client_id: this.clientId,
              client_secret: this.clientSecret,
            }),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
          );
          logger.info("Access token obtained with main client");
        }
      }

      return tokenResponse.data.access_token;
    } catch (error) {
      logger.error(
        "Failed to get admin access token:",
        error.response?.data || error.message
      );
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
          credentials: [
            {
              type: "client_credentials",
              value: password,
              temporary: false,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
    } catch (error) {
      throw new KeycloakCreationFailedError();
    }
  }

  /**
   * Create user in Keycloak with temporary password
   * @param {string} email - User email
   * @param {string} tempPassword - Temporary password
   * @param {string} adminAccessToken - Admin access token
   */
  async createUserTemporaryInKeycloak(email, tempPassword, adminAccessToken) {
    try {
      logger.info(
        `Creating user with temporary password in Keycloak: ${email}`
      );

      const response = await axios.post(
        `${this.baseUrl}/admin/realms/${this.realm}/users`,
        {
          username: email.toLowerCase(),
          email: email.toLowerCase(),
          enabled: true,
          emailVerified: true, // Auto-verify email for stakeholders
          credentials: [
            {
              type: "password",
              value: tempPassword,
              temporary: true, // This is the key difference - temporary password
            },
          ],
          requiredActions: ["UPDATE_PASSWORD"], // Force password change on first login
        },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      logger.info(
        `User created successfully in Keycloak with temporary password: ${email}`
      );
      return response.data;
    } catch (error) {
      logger.error(
        `Failed to create user with temporary password in Keycloak: ${email}`,
        {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message,
          url: `${this.baseUrl}/admin/realms/${this.realm}/users`,
          realm: this.realm,
        }
      );

      // If user already exists, try to find them instead of failing
      if (error.response?.status === 409) {
        logger.info(
          `User ${email} already exists in Keycloak, attempting to find them`
        );
        try {
          const existingUser = await this.findKeycloakUserByEmail(
            email,
            adminAccessToken
          );
          logger.info(`Found existing user in Keycloak: ${email}`);
          return existingUser;
        } catch (findError) {
          logger.error(
            `Failed to find existing user ${email}:`,
            findError.message
          );
        }
      }

      // For 403 errors, provide more specific guidance
      if (error.response?.status === 403) {
        logger.error(
          `Keycloak 403 Forbidden - Check admin permissions and token validity for realm: ${this.realm}`
        );
        throw new Error(
          `Keycloak admin access denied. Please verify admin credentials and permissions for realm '${this.realm}'.`
        );
      }

      throw new KeycloakCreationFailedError();
    }
  }

  async findKeycloakUserByEmail(email, adminAccessToken) {
    try {
      const getUserResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${
          this.realm
        }/users?email=${encodeURIComponent(email.toLowerCase())}`,
        { headers: { Authorization: `Bearer ${adminAccessToken}` } }
      );
      const user = getUserResponse.data.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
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
        { headers: { Authorization: `Bearer ${adminAccessToken}` } }
      );
      const roles = rolesResponse.data.filter((role) =>
        rolesToAssign.includes(role.name)
      );

      await axios.post(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/role-mappings/realm`,
        roles,
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      return roles.map((r) => r.name);
    } catch (error) {
      throw new KeycloakRoleAssignmentFailedError();
    }
  }

  async updatePassword(userId, newPassword, adminAccessToken) {
    try {
      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/reset-password`,
        {
          type: "password",
          temporary: false,
          value: newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      logger.info(`Password updated successfully for user ${userId}`);
    } catch (error) {
      logger.error(
        "Error updating password:",
        error.response?.data || error.message
      );
      throw new Error("Failed to update password");
    }
  }

  async sendResetPasswordEmail(keycloakId) {
    try {
      const adminAccessToken = await this.getAdminAccessToken();

      const actions = ["UPDATE_PASSWORD"];

      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}/execute-actions-email`,
        actions,
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
          params: {
            client_id: this.clientId, // Keycloak requiert parfois ce paramètre
          },
        }
      );
    } catch (error) {
      logger.error(
        "Error sending reset password email from Keycloak:",
        error.response?.data || error.message
      );
      throw new Error("Failed to send reset password email");
    }
  }

  async deleteUserFromKeycloak(userId, adminAccessToken) {
    try {
      await axios.delete(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${userId}`,
        { headers: { Authorization: `Bearer ${adminAccessToken}` } }
      );
    } catch (error) {
      logger.error(
        "Failed to delete user from Keycloak:",
        error.response?.data || error.message
      );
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
            "Content-Type": "application/json",
          },
        }
      );
    } catch (error) {
      logger.error(
        "Error updating user in Keycloak:",
        error.response?.data || error.message
      );
      throw new KeycloakUpdateError();
    }
  }
  async logoutUser(refreshToken) {
    try {
      const params = new URLSearchParams();
      params.append("client_id", this.clientId);
      params.append("client_secret", this.clientSecret);
      params.append("refresh_token", refreshToken);

      await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/logout`,
        params,
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      logger.info("User successfully logged out from Keycloak.");
    } catch (error) {
      logger.error(
        "Error while logging out from Keycloak:",
        error.response?.data || error.message
      );

      // Pass the response object along with the error
      const customError = new Error("Failed to logout from Keycloak.");
      customError.response = error.response;
      throw customError;
    }
  }

  async introspectToken(accessToken) {
    try {
      const params = new URLSearchParams();
      params.append("token", accessToken);
      params.append("client_id", this.clientId);
      params.append("client_secret", this.clientSecret);

      const response = await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token/introspect`,
        params,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      return response.data;
    } catch (error) {
      logger.error(
        "Error during token introspection:",
        error.response?.data || error.message
      );
      throw new Error("Failed to introspect token");
    }
  }

  async refreshToken(refreshToken) {
    try {
      const data = new URLSearchParams();
      data.append("grant_type", "refresh_token");
      data.append("client_id", this.clientId);
      data.append("client_secret", this.clientSecret);
      data.append("refresh_token", refreshToken);

      const response = await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
        data,
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        }
      );
      return response.data;
    } catch (error) {
      logger.error("Error while refreshing token Service:", error);
      throw new KeycloakServiceUnavailableError();
    }
  }

  async getUserIdByEmail(email, adminAccessToken) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/users`,
        {
          params: { email },
          headers: { Authorization: `Bearer ${adminAccessToken}` },
        }
      );
      if (response.data.length === 0) {
        throw new Error("User not found");
      }
      return response.data[0].id; // On suppose que l'email est unique
    } catch (error) {
      throw new Error("Failed to retrieve user ID by email");
    }
  }

  async generateNewAccessTokenForUser(keycloakId) {
    try {
      const tokenResponse = await axios.post(
        `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "client_credentials",
          client_id: this.clientId,
          client_secret: this.clientSecret,
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );
      return tokenResponse.data.access_token;
    } catch (error) {
      throw new Error(
        `Failed to generate new access token for user ID ${keycloakId}`
      );
    }
  }

  async getUserAccessTokenById(keycloakId) {
    try {
      const newAccessToken = await this.generateNewAccessTokenForUser(
        keycloakId
      );
      return newAccessToken;
    } catch (error) {
      throw new Error(
        `Failed to process token for Keycloak ID ${keycloakId}: ${error.message}`
      );
    }
  }

  async setEmailVerified(keycloakId) {
    try {
      const adminAccessToken = await this.getAdminAccessToken();
      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}`,
        { emailVerified: true },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      logger.info(`Email verified for user ID ${keycloakId}`);
    } catch (error) {
      logger.error(
        `Failed to set email verified for user ID ${keycloakId}:`,
        error.response?.data || error.message
      );
      throw new KeycloakUpdateError(
        `Unable to verify email for user ID ${keycloakId}`
      );
    }
  }

  /**
   * Configure client settings to extend refresh token lifetime to 2 weeks
   * This method should be called during application initialization
   */
  async configureClientRefreshTokenLifetime() {
    try {
      const adminAccessToken = await this.getAdminAccessToken();

      // Get current client configuration
      const clientsResponse = await axios.get(
        `${this.baseUrl}/admin/realms/${this.realm}/clients?clientId=${this.clientId}`,
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (clientsResponse.data.length === 0) {
        logger.error(`Client ${this.clientId} not found`);
        return;
      }

      const clientInternalId = clientsResponse.data[0].id;

      // Update client configuration for 2 weeks refresh token (1209600 seconds)
      const twoWeeksInSeconds = 14 * 24 * 60 * 60; // 1209600 seconds

      await axios.put(
        `${this.baseUrl}/admin/realms/${this.realm}/clients/${clientInternalId}`,
        {
          attributes: {
            "access.token.lifespan": "3600", // Keep access token at 1 hour
            "client.offline.session.idle.timeout": twoWeeksInSeconds.toString(), // 2 weeks
            "client.offline.session.max.lifespan": twoWeeksInSeconds.toString(), // 2 weeks
            "client.session.idle.timeout": twoWeeksInSeconds.toString(), // 2 weeks
            "client.session.max.lifespan": twoWeeksInSeconds.toString(), // 2 weeks
          },
        },
        {
          headers: {
            Authorization: `Bearer ${adminAccessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      logger.info(
        `Client ${this.clientId} configured with 2 weeks refresh token lifetime`
      );
    } catch (error) {
      logger.error(
        `Failed to configure client refresh token lifetime:`,
        error.response?.data || error.message
      );
      // Don't throw error here as this is not critical for app startup
    }
  }
}

module.exports = new KeycloakService();
