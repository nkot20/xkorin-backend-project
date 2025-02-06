const userRepository = require('../repositories/UserRepository');
const KeycloakService = require('./keycloakService');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const ServerInternalError = require('../exceptions/ServerInternalError');
const ValidationError = require('../exceptions/ValidationError'); // Custom error for invalid data
const UserRepository = require('../repositories/UserRepository');
const UsagerRepository = require('../repositories/UsagerRepository');
const logger = require('../logger');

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


  async updateUserAndUsager(keycloakId, updates,userId) {
    if (!keycloakId) {
      throw new Error('Keycloak ID is required.');
    }
  
    try {
      // Retrieve user and usager in parallel
      const [user, usager] = await Promise.all([
        UsagerRepository.getUserByKeycloakId(keycloakId),
        UsagerRepository.getUsagerByUserId(userId) // Assuming updates.userId holds the user reference
      ]);
  
      if (!user) {
        throw new UserNotFoundError();
      }
  
      // Filter updates for user and usager
      const allowedFields = {
        user: ['email', 'name', 'status', 'avatar', 'role', 'isValided', 'alreadyLogin'],
        usager: ['matrimonial_status', 'level_of_education', 'function']
      };
  
      const filteredUpdates = {
        user: this.filterAllowedFields(updates, allowedFields.user),
        usager: this.filterAllowedFields(updates, allowedFields.usager)
      };
  
      // Update Keycloak if required
      if (filteredUpdates.user.email || filteredUpdates.user.name) {
        await this.updateKeycloak(keycloakId, {
          email: filteredUpdates.user.email,
          firstName: filteredUpdates.user.name
        });
      }
  
      // Update user and usager in parallel
      const [updatedUser, updatedUsager] = await Promise.all([
        userRepository.updateUser(user._id, filteredUpdates.user),
        usager ? UsagerRepository.updateUsager(usager._id, filteredUpdates.usager) : null
      ]);
  
      // Return updated data
      return {
        user: updatedUser,
        usager: updatedUsager
      };
    } catch (error) {
      throw error;
    }
  }
  
  // Helper method to filter allowed fields
  filterAllowedFields(updates, allowedFields) {
    return Object.keys(updates).reduce((filtered, field) => {
      if (allowedFields.includes(field) && updates[field] !== undefined) {
        filtered[field] = updates[field];
      }
      return filtered;
    }, {});
  }
  
  // Helper method to update Keycloak
  async updateKeycloak(keycloakId, data) {
    if (Object.keys(data).length > 0) {
      try {
        const adminAccessToken = await KeycloakService.getAdminAccessToken();
        await KeycloakService.updateUserInKeycloak(keycloakId, data, adminAccessToken);
      } catch (error) {
        throw new ServerInternalError('Failed to update Keycloak.');
      }
    }
  }
  
  

  
}

module.exports = new UserService();
