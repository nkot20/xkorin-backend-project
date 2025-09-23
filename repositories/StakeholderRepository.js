const { ProgIntActors } = require("../models/Prog_Int_Actors");
const logger = require("../logger");

/**
 * Repository for Stakeholder data access operations
 * Handles all database interactions for stakeholders
 */
class StakeholderRepository {
  /**
   * Create a new stakeholder
   * @param {Object} stakeholderData - Stakeholder data
   * @returns {Promise<Object>} Created stakeholder
   */
  async create(stakeholderData) {
    try {
      const stakeholder = new ProgIntActors(stakeholderData);
      const savedStakeholder = await stakeholder.save();
      logger.info(`Stakeholder created in DB: ${savedStakeholder._id}`);
      return savedStakeholder;
    } catch (error) {
      logger.error(`Error creating stakeholder in DB: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholder by ID
   * @param {string} stakeholderId - Stakeholder ID
   * @param {Object} options - Query options (populate, select, etc.)
   * @returns {Promise<Object|null>} Stakeholder or null
   */
  async findById(stakeholderId, options = {}) {
    try {
      let query = ProgIntActors.findById(stakeholderId);

      if (options.populate) {
        if (Array.isArray(options.populate)) {
          options.populate.forEach((field) => {
            query = query.populate(field);
          });
        } else {
          query = query.populate(options.populate);
        }
      }

      if (options.select) {
        query = query.select(options.select);
      }

      const stakeholder = await query.exec();
      return stakeholder;
    } catch (error) {
      logger.error(`Error finding stakeholder by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholder by query
   * @param {Object} query - MongoDB query
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Stakeholder or null
   */
  async findOne(query, options = {}) {
    try {
      let mongoQuery = ProgIntActors.findOne(query);

      if (options.populate) {
        if (Array.isArray(options.populate)) {
          options.populate.forEach((field) => {
            mongoQuery = mongoQuery.populate(field);
          });
        } else {
          mongoQuery = mongoQuery.populate(options.populate);
        }
      }

      if (options.select) {
        mongoQuery = mongoQuery.select(options.select);
      }

      const stakeholder = await mongoQuery.exec();
      return stakeholder;
    } catch (error) {
      logger.error(`Error finding stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find multiple stakeholders
   * @param {Object} query - MongoDB query
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of stakeholders
   */
  async find(query = {}, options = {}) {
    try {
      let mongoQuery = ProgIntActors.find(query);

      if (options.populate) {
        if (Array.isArray(options.populate)) {
          options.populate.forEach((field) => {
            mongoQuery = mongoQuery.populate(field);
          });
        } else {
          mongoQuery = mongoQuery.populate(options.populate);
        }
      }

      if (options.select) {
        mongoQuery = mongoQuery.select(options.select);
      }

      if (options.sort) {
        mongoQuery = mongoQuery.sort(options.sort);
      }

      if (options.limit) {
        mongoQuery = mongoQuery.limit(options.limit);
      }

      if (options.skip) {
        mongoQuery = mongoQuery.skip(options.skip);
      }

      const stakeholders = await mongoQuery.exec();
      return stakeholders;
    } catch (error) {
      logger.error(`Error finding stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update stakeholder by ID
   * @param {string} stakeholderId - Stakeholder ID
   * @param {Object} updateData - Data to update
   * @param {Object} options - Update options
   * @returns {Promise<Object|null>} Updated stakeholder
   */
  async findByIdAndUpdate(stakeholderId, updateData, options = {}) {
    try {
      const defaultOptions = {
        new: true,
        runValidators: true,
        ...options,
      };

      const updatedStakeholder = await ProgIntActors.findByIdAndUpdate(
        stakeholderId,
        updateData,
        defaultOptions
      );

      if (updatedStakeholder) {
        logger.info(`Stakeholder updated in DB: ${stakeholderId}`);
      }

      return updatedStakeholder;
    } catch (error) {
      logger.error(`Error updating stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete stakeholder by ID
   * @param {string} stakeholderId - Stakeholder ID
   * @returns {Promise<Object|null>} Deleted stakeholder
   */
  async findByIdAndDelete(stakeholderId) {
    try {
      const deletedStakeholder = await ProgIntActors.findByIdAndDelete(
        stakeholderId
      );

      if (deletedStakeholder) {
        logger.info(`Stakeholder deleted from DB: ${stakeholderId}`);
      }

      return deletedStakeholder;
    } catch (error) {
      logger.error(`Error deleting stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholders by program ID
   * @param {string} programId - Program ID
   * @param {Object} filters - Additional filters
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of stakeholders
   */
  async findByProgram(programId, filters = {}, options = {}) {
    try {
      const query = { ProgramId: programId, ...filters };

      const defaultOptions = {
        populate: ["UserOrganisationId"],
        sort: { rolePriority: -1, createdAt: 1 },
        ...options,
      };

      return await this.find(query, defaultOptions);
    } catch (error) {
      logger.error(`Error finding stakeholders by program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholders by role
   * @param {string} programId - Program ID
   * @param {string} role - Main role
   * @param {string} subRole - Sub-role (optional)
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of stakeholders
   */
  async findByRole(programId, role, subRole = null, options = {}) {
    try {
      const query = { ProgramId: programId, role };
      if (subRole) query.subRole = subRole;

      const defaultOptions = {
        populate: ["UserOrganisationId"],
        sort: { rolePriority: -1, createdAt: 1 },
        ...options,
      };

      return await this.find(query, defaultOptions);
    } catch (error) {
      logger.error(`Error finding stakeholders by role: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find active stakeholders for a program
   * @param {string} programId - Program ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of active stakeholders
   */
  async findActiveByProgram(programId, options = {}) {
    try {
      const query = {
        ProgramId: programId,
        status: "active",
        isActive: true,
      };

      const defaultOptions = {
        populate: ["UserOrganisationId"],
        sort: { rolePriority: -1, createdAt: 1 },
        ...options,
      };

      return await this.find(query, defaultOptions);
    } catch (error) {
      logger.error(`Error finding active stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholders with specific permission
   * @param {string} programId - Program ID
   * @param {string} permission - Permission to check
   * @param {Object} options - Query options
   * @returns {Promise<Array>} Array of stakeholders with permission
   */
  async findWithPermission(programId, permission, options = {}) {
    try {
      const query = { ProgramId: programId, status: "active" };

      const defaultOptions = {
        populate: ["UserOrganisationId"],
        ...options,
      };

      const stakeholders = await this.find(query, defaultOptions);

      // Filter by permission (this needs to be done in memory since permissions are virtual)
      return stakeholders.filter((stakeholder) =>
        stakeholder.hasPermission(permission)
      );
    } catch (error) {
      logger.error(
        `Error finding stakeholders with permission: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Find stakeholder by invitation token
   * @param {string} invitationToken - Invitation token
   * @param {Object} options - Query options
   * @returns {Promise<Object|null>} Stakeholder or null
   */
  async findByInvitationToken(invitationToken, options = {}) {
    try {
      const query = { invitationToken };

      const defaultOptions = {
        populate: ["UserOrganisationId", "ProgramId"],
        ...options,
      };

      return await this.findOne(query, defaultOptions);
    } catch (error) {
      logger.error(
        `Error finding stakeholder by invitation token: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Check if stakeholder already exists with same role/subRole
   * @param {string} userOrganisationId - User organisation ID
   * @param {string} programId - Program ID
   * @param {string} role - Main role
   * @param {string} subRole - Sub-role
   * @param {string} excludeId - ID to exclude from check
   * @returns {Promise<boolean>} True if duplicate exists
   */
  async checkDuplicate(
    userOrganisationId,
    programId,
    role,
    subRole,
    excludeId = null
  ) {
    try {
      const query = {
        UserOrganisationId: userOrganisationId,
        ProgramId: programId,
        role,
        subRole,
      };

      if (excludeId) {
        query._id = { $ne: excludeId };
      }

      const existing = await this.findOne(query);
      return !!existing;
    } catch (error) {
      logger.error(`Error checking duplicate stakeholder: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get stakeholder statistics for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Statistics object
   */
  async getStatsByProgram(programId) {
    try {
      const stakeholders = await this.findByProgram(programId);

      const stats = {
        total: stakeholders.length,
        active: 0,
        pending: 0,
        invited: 0,
        declined: 0,
        inactive: 0,
        byRole: {},
        bySubRole: {},
      };

      stakeholders.forEach((stakeholder) => {
        // Count by status
        stats[stakeholder.status] = (stats[stakeholder.status] || 0) + 1;

        // Count by role
        const role = stakeholder.role;
        stats.byRole[role] = (stats.byRole[role] || 0) + 1;

        // Count by sub-role
        if (stakeholder.subRole) {
          const key = `${role}.${stakeholder.subRole}`;
          stats.bySubRole[key] = (stats.bySubRole[key] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      logger.error(`Error getting stakeholder statistics: ${error.message}`);
      throw error;
    }
  }

  /**
   * Count stakeholders by query
   * @param {Object} query - MongoDB query
   * @returns {Promise<number>} Count of stakeholders
   */
  async count(query = {}) {
    try {
      const count = await ProgIntActors.countDocuments(query);
      return count;
    } catch (error) {
      logger.error(`Error counting stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Aggregate stakeholders
   * @param {Array} pipeline - Aggregation pipeline
   * @returns {Promise<Array>} Aggregation result
   */
  async aggregate(pipeline) {
    try {
      const result = await ProgIntActors.aggregate(pipeline);
      return result;
    } catch (error) {
      logger.error(`Error aggregating stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update multiple stakeholders
   * @param {Object} query - Query to match stakeholders
   * @param {Object} updateData - Data to update
   * @param {Object} options - Update options
   * @returns {Promise<Object>} Update result
   */
  async updateMany(query, updateData, options = {}) {
    try {
      const result = await ProgIntActors.updateMany(query, updateData, options);
      logger.info(
        `Updated ${result.modifiedCount} stakeholders matching query`
      );
      return result;
    } catch (error) {
      logger.error(`Error updating multiple stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete multiple stakeholders
   * @param {Object} query - Query to match stakeholders
   * @returns {Promise<Object>} Delete result
   */
  async deleteMany(query) {
    try {
      const result = await ProgIntActors.deleteMany(query);
      logger.info(`Deleted ${result.deletedCount} stakeholders matching query`);
      return result;
    } catch (error) {
      logger.error(`Error deleting multiple stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Bulk operations on stakeholders
   * @param {Array} operations - Array of bulk operations
   * @returns {Promise<Object>} Bulk operation result
   */
  async bulkWrite(operations) {
    try {
      const result = await ProgIntActors.bulkWrite(operations);
      logger.info(`Bulk operation completed: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      logger.error(`Error in bulk operation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find stakeholders by UserOrganisation ID
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} List of stakeholders
   */
  async findByUserOrganisation(userOrganisationId) {
    try {
      const stakeholders = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
      });
      logger.info(
        `Found ${stakeholders.length} stakeholders for UserOrganisation: ${userOrganisationId}`
      );
      return stakeholders;
    } catch (error) {
      logger.error(
        `Error finding stakeholders by UserOrganisation: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new StakeholderRepository();
