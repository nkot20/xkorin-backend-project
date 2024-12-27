const userRepository = require('../repositories/userRepository');
const KeycloakService = require('./KeycloakService');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const ServerInternalError = require('../exceptions/ServerInternalError');
const ValidationError = require('../exceptions/ValidationError'); // Custom error for invalid data

class UserService {
  async updateUser(keycloakId, updates) {
    if (!keycloakId) {
      // This could also be a ValidationError or custom domain error
      throw new Error('Keycloak ID is required.');
    }

    // 1. Check if user exists
    const user = await userRepository.getUserByKeycloakId(keycloakId);
    if (!user) {
      throw new UserNotFoundError(); // domain error if not found
    }

    // 2. Maybe some domain checks, filtering allowed fields, etc.
    const allowedFields = ['email', 'name', 'status', 'avatar', 'role', 'isValided', 'alreadyLogin'];
    const filteredUpdates = {};
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    });

    // 3. Update Keycloak if necessary
    const dataKeycloak = {};
    if (filteredUpdates.email) {
      dataKeycloak.email = filteredUpdates.email;
    }
    if (filteredUpdates.name) {
      dataKeycloak.firstName = filteredUpdates.name;
    }

    if (Object.keys(dataKeycloak).length > 0) {
      try {
        const adminAccessToken = await KeycloakService.getAdminAccessToken();
        await KeycloakService.updateUserInKeycloak(keycloakId, dataKeycloak, adminAccessToken);
      } catch (error) {
        throw new ServerInternalError('Failed to update user in Keycloak.');
      }
    }

    // 4. Update in MongoDB
    try {
      const updatedUser = await userRepository.updateUser(user._id, filteredUpdates);
      return updatedUser;
    } catch (error) {
      throw new ServerInternalError('Failed to update user in the database.');
    }
  }
}

module.exports = new UserService();
