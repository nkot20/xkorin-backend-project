const stakeholderService = require("../services/StakeholderService");
const {
  StakeholderRoles,
  StakeholderSubRoles,
} = require("../models/Prog_Int_Actors");
const logger = require("../logger");

/**
 * Controller for stakeholder management operations
 * Handles HTTP requests and responses for stakeholder functionality
 */
class StakeholderController {
  /**
   * Add a new stakeholder to a program
   * @route POST /stakeholder/program/:programId
   */
  async addStakeholder(req, res) {
    try {
      const { programId } = req.params;
      const currentUserId = req.user?._id || req.user?.id;
      const language = req.lang || "en";

      const stakeholderData = {
        ...req.body,
        programId: programId || req.body.programId,
        language,
      };

      const result = await stakeholderService.addStakeholder(
        stakeholderData,
        currentUserId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: {
          stakeholder: result.stakeholder,
          user: result.user,
          userOrganisation: result.userOrganisation,
          isNewUser: result.isNewUser,
        },
      });
    } catch (error) {
      logger.error(`Error adding stakeholder: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to add stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Update stakeholder role and information
   * @route PUT /stakeholder/:stakeholderId
   */
  async updateStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;
      const { role, subRole, ...additionalData } = req.body;

      let stakeholder;

      if (role || subRole) {
        // Update role and sub-role
        stakeholder = await stakeholderService.updateStakeholderRole(
          stakeholderId,
          role,
          subRole,
          additionalData
        );
      } else {
        // Update other fields only
        stakeholder = await stakeholderService.updateStakeholderRole(
          stakeholderId,
          undefined,
          undefined,
          additionalData
        );
      }

      res.status(200).json({
        success: true,
        message: "Stakeholder updated successfully",
        data: stakeholder,
      });
    } catch (error) {
      logger.error(`Error updating stakeholder: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to update stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Invite a stakeholder
   * @route POST /stakeholder/:stakeholderId/invite
   */
  async inviteStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;

      const stakeholder = await stakeholderService.inviteStakeholder(
        stakeholderId
      );

      res.status(200).json({
        success: true,
        message: "Stakeholder invited successfully",
        data: {
          stakeholder,
          invitationToken: stakeholder.invitationToken,
        },
      });
    } catch (error) {
      logger.error(`Error inviting stakeholder: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to invite stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Accept stakeholder invitation
   * @route POST /stakeholder/invitation/accept
   */
  async acceptInvitation(req, res) {
    try {
      const { invitationToken } = req.body;

      if (!invitationToken) {
        return res.status(400).json({
          success: false,
          message: "Invitation token is required",
        });
      }

      const stakeholder = await stakeholderService.acceptInvitation(
        invitationToken
      );

      res.status(200).json({
        success: true,
        message: "Invitation accepted successfully",
        data: stakeholder,
      });
    } catch (error) {
      logger.error(`Error accepting invitation: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to accept invitation",
        error: error.message,
      });
    }
  }

  /**
   * Get stakeholder by ID
   * @route GET /stakeholder/:stakeholderId
   */
  async getStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;

      const stakeholder = await stakeholderService.getStakeholderById(
        stakeholderId
      );

      res.status(200).json({
        success: true,
        data: stakeholder,
      });
    } catch (error) {
      logger.error(`Error getting stakeholder: ${error.message}`);

      if (error.message === "Stakeholder not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: "Failed to get stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Get all stakeholders for a program
   * @route GET /stakeholder/program/:programId
   */
  async getStakeholdersByProgram(req, res) {
    try {
      const { programId } = req.params;
      const { status, role, subRole, active } = req.query;

      const filters = {};
      if (status) filters.status = status;
      if (role) filters.role = role;
      if (subRole) filters.subRole = subRole;
      if (active !== undefined) filters.isActive = active === "true";

      const stakeholders = await stakeholderService.getStakeholdersByProgram(
        programId,
        filters
      );

      res.status(200).json({
        success: true,
        count: stakeholders.length,
        data: stakeholders,
      });
    } catch (error) {
      logger.error(`Error getting stakeholders by program: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to get stakeholders",
        error: error.message,
      });
    }
  }

  /**
   * Get stakeholders by role
   * @route GET /stakeholder/program/:programId/role/:role
   */
  async getStakeholdersByRole(req, res) {
    try {
      const { programId, role } = req.params;
      const { subRole } = req.query;

      const stakeholders = await stakeholderService.getStakeholdersByRole(
        programId,
        role,
        subRole
      );

      res.status(200).json({
        success: true,
        count: stakeholders.length,
        data: stakeholders,
      });
    } catch (error) {
      logger.error(`Error getting stakeholders by role: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to get stakeholders by role",
        error: error.message,
      });
    }
  }

  /**
   * Get stakeholders with specific permission
   * @route GET /stakeholder/program/:programId/permission/:permission
   */
  async getStakeholdersWithPermission(req, res) {
    try {
      const { programId, permission } = req.params;

      const stakeholders =
        await stakeholderService.getStakeholdersWithPermission(
          programId,
          permission
        );

      res.status(200).json({
        success: true,
        count: stakeholders.length,
        data: stakeholders,
      });
    } catch (error) {
      logger.error(
        `Error getting stakeholders with permission: ${error.message}`
      );
      res.status(500).json({
        success: false,
        message: "Failed to get stakeholders with permission",
        error: error.message,
      });
    }
  }

  /**
   * Remove stakeholder from program
   * @route DELETE /stakeholder/:stakeholderId
   */
  async removeStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;
      const { cascadeDelete } = req.query; // Optional parameter for cascade deletion

      // Convert string to boolean
      const shouldCascadeDelete =
        cascadeDelete === "true" || cascadeDelete === true;

      await stakeholderService.removeStakeholder(
        stakeholderId,
        shouldCascadeDelete
      );

      const message = shouldCascadeDelete
        ? "Stakeholder and associated data removed successfully"
        : "Stakeholder removed successfully";

      res.status(200).json({
        success: true,
        message: message,
        cascadeDelete: shouldCascadeDelete,
      });
    } catch (error) {
      logger.error(`Error removing stakeholder: ${error.message}`);

      if (error.message === "Stakeholder not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      res.status(500).json({
        success: false,
        message: "Failed to remove stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Get available sub-roles for a main role
   * @route GET /stakeholder/roles/:role/sub-roles
   */
  async getAvailableSubRoles(req, res) {
    try {
      const { role } = req.params;

      const subRoles = stakeholderService.getAvailableSubRoles(role);

      res.status(200).json({
        success: true,
        data: subRoles,
      });
    } catch (error) {
      logger.error(`Error getting sub-roles: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to get sub-roles",
        error: error.message,
      });
    }
  }

  /**
   * Get all available main roles
   * @route GET /stakeholder/roles
   */
  async getAllRoles(req, res) {
    try {
      const roles = stakeholderService.getAllRoles();

      // Format roles with their available sub-roles
      const rolesWithSubRoles = roles.map((role) => ({
        role,
        displayName: role.charAt(0).toUpperCase() + role.slice(1),
        subRoles: stakeholderService.getAvailableSubRoles(role),
      }));

      res.status(200).json({
        success: true,
        data: rolesWithSubRoles,
      });
    } catch (error) {
      logger.error(`Error getting all roles: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to get roles",
        error: error.message,
      });
    }
  }

  /**
   * Get stakeholder statistics for a program
   * @route GET /stakeholder/program/:programId/stats
   */
  async getStakeholderStats(req, res) {
    try {
      const { programId } = req.params;

      const stats = await stakeholderService.getStakeholderStats(programId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error(`Error getting stakeholder stats: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to get stakeholder statistics",
        error: error.message,
      });
    }
  }

  /**
   * Activate a stakeholder (admin action)
   * @route POST /stakeholder/:stakeholderId/activate
   */
  async activateStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;

      const stakeholder = await stakeholderService.getStakeholderById(
        stakeholderId
      );
      await stakeholder.activate();

      res.status(200).json({
        success: true,
        message: "Stakeholder activated successfully",
        data: stakeholder,
      });
    } catch (error) {
      logger.error(`Error activating stakeholder: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to activate stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Deactivate a stakeholder (admin action)
   * @route POST /stakeholder/:stakeholderId/deactivate
   */
  async deactivateStakeholder(req, res) {
    try {
      const { stakeholderId } = req.params;

      const stakeholder = await stakeholderService.getStakeholderById(
        stakeholderId
      );
      await stakeholder.deactivate();

      res.status(200).json({
        success: true,
        message: "Stakeholder deactivated successfully",
        data: stakeholder,
      });
    } catch (error) {
      logger.error(`Error deactivating stakeholder: ${error.message}`);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to deactivate stakeholder",
        error: error.message,
      });
    }
  }

  /**
   * Validate role combination
   * @route POST /stakeholder/validate-role
   */
  async validateRoleCombination(req, res) {
    try {
      const { role, subRole } = req.body;

      if (!role) {
        return res.status(400).json({
          success: false,
          message: "Role is required",
        });
      }

      const isValid = stakeholderService.isValidRoleCombination(role, subRole);

      res.status(200).json({
        success: true,
        data: {
          isValid,
          role,
          subRole,
        },
      });
    } catch (error) {
      logger.error(`Error validating role combination: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Failed to validate role combination",
        error: error.message,
      });
    }
  }
}

module.exports = new StakeholderController();
