const logger = require("../logger");
const organizationService = require("../services/OrganizationService");

/**
 * Organization Controller
 * Handles HTTP requests for organization management
 */
class OrganizationController {
  /**
   * Get all organizations
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getAllOrganizations(req, res) {
    try {
      logger.info("Getting all organizations");

      const organizations = await organizationService.getAllOrganizations();

      res.status(200).json({
        status: true,
        message: "Organizations retrieved successfully",
        data: organizations,
        total: organizations.length,
      });
    } catch (error) {
      logger.error("Error getting all organizations:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while getting organizations",
        error: error.message,
      });
    }
  }

  /**
   * Get organization by ID
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getOrganizationById(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Getting organization by ID: ${id}`);

      const organization = await organizationService.getOrganizationById(id);

      if (!organization) {
        return res.status(404).json({
          status: false,
          message: "Organization not found",
        });
      }

      res.status(200).json({
        status: true,
        message: "Organization retrieved successfully",
        data: organization,
      });
    } catch (error) {
      logger.error("Error getting organization by ID:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while getting organization",
        error: error.message,
      });
    }
  }

  /**
   * Create a new organization
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async createOrganization(req, res) {
    try {
      logger.info("Creating new organization", { data: req.body });

      const organization = await organizationService.createOrganization(
        req.body
      );

      res.status(201).json({
        status: true,
        message: "Organization created successfully",
        data: organization,
      });
    } catch (error) {
      logger.error("Error creating organization:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      // Handle duplicate key error
      if (error.code === 11000) {
        return res.status(400).json({
          status: false,
          message: "Organization with this name already exists",
          error: "DUPLICATE_ORGANIZATION",
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while creating organization",
        error: error.message,
      });
    }
  }

  /**
   * Update an organization
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async updateOrganization(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Updating organization: ${id}`, { data: req.body });

      const organization = await organizationService.updateOrganization(
        id,
        req.body
      );

      if (!organization) {
        return res.status(404).json({
          status: false,
          message: "Organization not found",
        });
      }

      res.status(200).json({
        status: true,
        message: "Organization updated successfully",
        data: organization,
      });
    } catch (error) {
      logger.error("Error updating organization:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      // Handle duplicate key error
      if (error.code === 11000) {
        return res.status(400).json({
          status: false,
          message: "Organization with this name already exists",
          error: "DUPLICATE_ORGANIZATION",
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while updating organization",
        error: error.message,
      });
    }
  }

  /**
   * Delete an organization
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async deleteOrganization(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Deleting organization: ${id}`);

      const deleted = await organizationService.deleteOrganization(id);

      if (!deleted) {
        return res.status(404).json({
          status: false,
          message: "Organization not found",
        });
      }

      res.status(200).json({
        status: true,
        message: "Organization deleted successfully",
      });
    } catch (error) {
      logger.error("Error deleting organization:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while deleting organization",
        error: error.message,
      });
    }
  }

  /**
   * Get all programs for an organization
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getOrganizationPrograms(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Getting programs for organization: ${id}`);

      const programs = await organizationService.getOrganizationPrograms(id);

      res.status(200).json({
        status: true,
        message: "Organization programs retrieved successfully",
        data: programs,
        total: programs.length,
      });
    } catch (error) {
      logger.error("Error getting organization programs:", error);

      // Handle specific error types
      if (error.name === "ValidationError") {
        return res.status(400).json({
          status: false,
          message: "Validation error",
          error: error.message,
        });
      }

      res.status(500).json({
        status: false,
        message: "Internal server error while getting organization programs",
        error: error.message,
      });
    }
  }
}

module.exports = new OrganizationController();
