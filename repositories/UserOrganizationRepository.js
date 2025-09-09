const UserOrganisation = require("../models/UserOrganisation");
const logger = require("../logger");

/**
 * Repository for managing user-organization relationships
 */
class UserOrganizationRepository {
  /**
   * Find user organization by ID
   * @param {string} id - UserOrganization ID
   * @returns {Promise<Object|null>} UserOrganization or null
   */
  async findById(id) {
    try {
      logger.info(`Finding user organization by ID: ${id}`);
      return await UserOrganisation.findById(id)
        .populate("user_id")
        .populate("organisation_id")
        .lean();
    } catch (error) {
      logger.error("Error finding user organization by ID:", error);
      throw error;
    }
  }

  /**
   * Find user organization by user and organization
   * @param {string} userId - User ID
   * @param {string} organizationId - Organization ID
   * @returns {Promise<Object|null>} UserOrganization or null
   */
  async findByUserAndOrganization(userId, organizationId) {
    try {
      logger.info(
        `Finding user organization for user ${userId} and org ${organizationId}`
      );
      return await UserOrganisation.findOne({
        user_id: userId,
        organisation_id: organizationId,
        status: "active",
      })
        .populate("user_id")
        .populate("organisation_id")
        .lean();
    } catch (error) {
      logger.error(
        "Error finding user organization by user and organization:",
        error
      );
      throw error;
    }
  }

  /**
   * Create a new user organization relationship
   * @param {Object} data - UserOrganization data
   * @returns {Promise<Object>} Created UserOrganization
   */
  async create(data) {
    try {
      logger.info("Creating user organization relationship", { data });
      const userOrg = new UserOrganisation({
        ...data,
        status: data.status || "active",
      });
      return await userOrg.save();
    } catch (error) {
      logger.error("Error creating user organization:", error);
      throw error;
    }
  }

  /**
   * Update user organization
   * @param {string} id - UserOrganization ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated UserOrganization
   */
  async update(id, updateData) {
    try {
      logger.info(`Updating user organization ${id}`, { updateData });
      return await UserOrganisation.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      })
        .populate("user_id")
        .populate("organisation_id");
    } catch (error) {
      logger.error("Error updating user organization:", error);
      throw error;
    }
  }

  /**
   * Find all user organizations for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} List of UserOrganizations
   */
  async findByUser(userId) {
    try {
      logger.info(`Finding user organizations for user: ${userId}`);
      return await UserOrganisation.find({
        user_id: userId,
        status: "active",
      })
        .populate("organisation_id")
        .lean();
    } catch (error) {
      logger.error("Error finding user organizations by user:", error);
      throw error;
    }
  }

  /**
   * Find all users for an organization
   * @param {string} organizationId - Organization ID
   * @returns {Promise<Array>} List of UserOrganizations
   */
  async findByOrganization(organizationId) {
    try {
      logger.info(`Finding users for organization: ${organizationId}`);
      return await UserOrganisation.find({
        organisation_id: organizationId,
        status: "active",
      })
        .populate("user_id")
        .lean();
    } catch (error) {
      logger.error("Error finding users by organization:", error);
      throw error;
    }
  }

  /**
   * Delete user organization relationship
   * @param {string} id - UserOrganization ID
   * @returns {Promise<boolean>} Success status
   */
  async delete(id) {
    try {
      logger.info(`Deleting user organization: ${id}`);
      const result = await UserOrganisation.findByIdAndUpdate(
        id,
        { status: "inactive" },
        { new: true }
      );
      return !!result;
    } catch (error) {
      logger.error("Error deleting user organization:", error);
      throw error;
    }
  }

  /**
   * Check if user has access to organization
   * @param {string} userId - User ID
   * @param {string} organizationId - Organization ID
   * @returns {Promise<boolean>} Access status
   */
  async hasAccess(userId, organizationId) {
    try {
      const count = await UserOrganisation.countDocuments({
        user_id: userId,
        organisation_id: organizationId,
        status: "active",
      });
      return count > 0;
    } catch (error) {
      logger.error("Error checking user organization access:", error);
      throw error;
    }
  }
}

module.exports = new UserOrganizationRepository();
