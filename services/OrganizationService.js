const logger = require("../logger");
const Organization = require("../models/Organization");
const Program = require("../models/Program");

/**
 * Organization Service
 * Handles business logic for organization management
 */
class OrganizationService {
  /**
   * Get all organizations
   * @returns {Promise<Array>} List of organizations
   */
  async getAllOrganizations() {
    try {
      logger.info("Getting all organizations from database");

      const organizations = await Organization.find({
        isDeleted: { $ne: true },
      }).sort({ createdAt: -1 });

      return organizations;
    } catch (error) {
      logger.error("Error getting all organizations:", error);
      throw error;
    }
  }

  /**
   * Get organization by ID
   * @param {string} id - Organization ID
   * @returns {Promise<Object|null>} Organization or null if not found
   */
  async getOrganizationById(id) {
    try {
      logger.info(`Getting organization by ID: ${id}`);

      const organization = await Organization.findOne({
        _id: id,
        isDeleted: { $ne: true },
      });

      return organization;
    } catch (error) {
      logger.error("Error getting organization by ID:", error);
      throw error;
    }
  }

  /**
   * Create a new organization
   * @param {Object} organizationData - Organization data
   * @returns {Promise<Object>} Created organization
   */
  async createOrganization(organizationData) {
    try {
      logger.info("Creating new organization", { data: organizationData });

      const organization = new Organization({
        ...organizationData,
        isDeleted: false,
      });

      const savedOrganization = await organization.save();

      logger.info(
        `Organization created successfully: ${savedOrganization._id}`
      );
      return savedOrganization;
    } catch (error) {
      logger.error("Error creating organization:", error);
      throw error;
    }
  }

  /**
   * Update an organization
   * @param {string} id - Organization ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object|null>} Updated organization or null if not found
   */
  async updateOrganization(id, updateData) {
    try {
      logger.info(`Updating organization: ${id}`, { data: updateData });

      const organization = await Organization.findOneAndUpdate(
        { _id: id, isDeleted: { $ne: true } },
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (organization) {
        logger.info(`Organization updated successfully: ${id}`);
      }

      return organization;
    } catch (error) {
      logger.error("Error updating organization:", error);
      throw error;
    }
  }

  /**
   * Delete an organization (soft delete)
   * @param {string} id - Organization ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   */
  async deleteOrganization(id) {
    try {
      logger.info(`Deleting organization: ${id}`);

      const organization = await Organization.findOneAndUpdate(
        { _id: id, isDeleted: { $ne: true } },
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );

      if (organization) {
        logger.info(`Organization deleted successfully: ${id}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error("Error deleting organization:", error);
      throw error;
    }
  }

  /**
   * Get all programs for an organization
   * @param {string} organizationId - Organization ID
   * @returns {Promise<Array>} List of programs
   */
  async getOrganizationPrograms(organizationId) {
    try {
      logger.info(`Getting programs for organization: ${organizationId}`);

      // First check if organization exists
      const organization = await this.getOrganizationById(organizationId);
      if (!organization) {
        throw new Error("Organization not found");
      }

      // Get programs associated with this organization
      const programs = await Program.find({
        userOrganizationId: organizationId,
        archived: { $ne: true },
      })
        .populate("programSteps")
        .populate("imprintIds")
        .sort({ createdAt: -1 });

      return programs;
    } catch (error) {
      logger.error("Error getting organization programs:", error);
      throw error;
    }
  }

  /**
   * Check if organization exists
   * @param {string} id - Organization ID
   * @returns {Promise<boolean>} True if exists, false otherwise
   */
  async organizationExists(id) {
    try {
      const count = await Organization.countDocuments({
        _id: id,
        isDeleted: { $ne: true },
      });
      return count > 0;
    } catch (error) {
      logger.error("Error checking organization existence:", error);
      throw error;
    }
  }

  /**
   * Get organization statistics
   * @param {string} organizationId - Organization ID
   * @returns {Promise<Object>} Organization statistics
   */
  async getOrganizationStats(organizationId) {
    try {
      logger.info(`Getting statistics for organization: ${organizationId}`);

      const organization = await this.getOrganizationById(organizationId);
      if (!organization) {
        throw new Error("Organization not found");
      }

      const programsCount = await Program.countDocuments({
        userOrganizationId: organizationId,
        archived: { $ne: true },
      });

      const activePrograms = await Program.countDocuments({
        userOrganizationId: organizationId,
        status: "OPEN",
        archived: { $ne: true },
      });

      return {
        organization,
        totalPrograms: programsCount,
        activePrograms,
        inactivePrograms: programsCount - activePrograms,
      };
    } catch (error) {
      logger.error("Error getting organization stats:", error);
      throw error;
    }
  }
}

module.exports = new OrganizationService();
