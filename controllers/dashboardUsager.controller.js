const DashboardUsagerService = require("../services/DashboardUsagerService");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const MissingUsagerIdError = require("../exceptions/usager/MissingUsagerIdError");
const logger = require("../logger");

/**
 * Controller class for Dashboard Usager
 * Handles HTTP requests related to user dashboard
 */
class DashboardUsagerController {
  /**
   * Get dashboard statistics for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getDashboardStats(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const dashboardStats = await DashboardUsagerService.getDashboardStats(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: dashboardStats,
      });
    } catch (error) {
      logger.error("Error in getDashboardStats controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get detailed projects for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserProjectsDetailed(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const projects = await DashboardUsagerService.getUserProjectsDetailed(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error) {
      logger.error("Error in getUserProjectsDetailed controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get detailed applications for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserApplicationsDetailed(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const applications =
        await DashboardUsagerService.getUserApplicationsDetailed(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: applications,
      });
    } catch (error) {
      logger.error("Error in getUserApplicationsDetailed controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get eligible open programs for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserEligibleOpenPrograms(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const eligiblePrograms =
        await DashboardUsagerService.getUserEligibleOpenPrograms(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: eligiblePrograms,
      });
    } catch (error) {
      logger.error("Error in getUserEligibleOpenPrograms controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get programs that user has applied to (candidated)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserAppliedPrograms(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const appliedPrograms =
        await DashboardUsagerService.getUserAppliedPrograms(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: appliedPrograms,
      });
    } catch (error) {
      logger.error("Error in getUserAppliedPrograms controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get projects per phase statistics for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsPerPhaseStats(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const phaseStats = await DashboardUsagerService.getProjectsPerPhaseStats(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: phaseStats,
      });
    } catch (error) {
      logger.error("Error in getProjectsPerPhaseStats controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Debug projects per phase for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async debugProjectsPerPhase(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        const err = new MissingUsagerIdError(req.lang || "en");
        return res.status(err.status).json({
          success: false,
          code: err.code,
          message: err.getMessage(req.lang || "en"),
        });
      }

      const debugInfo = await DashboardUsagerService.debugProjectsPerPhase(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: debugInfo,
      });
    } catch (error) {
      logger.error("Error in debugProjectsPerPhase controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get complete dashboard data for a user (stats + detailed data)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCompleteDashboard(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_USAGER_ID",
          message: "UserOrganisation ID is required",
        });
      }

      // Get all dashboard data in parallel for better performance
      const [
        dashboardStats,
        detailedProjects,
        detailedApplications,
        eligiblePrograms,
      ] = await Promise.all([
        DashboardUsagerService.getDashboardStats(userOrganisationId),
        DashboardUsagerService.getUserProjectsDetailed(userOrganisationId),
        DashboardUsagerService.getUserApplicationsDetailed(userOrganisationId),
        DashboardUsagerService.getUserEligibleOpenPrograms(userOrganisationId),
      ]);

      const completeDashboard = {
        stats: dashboardStats,
        projects: detailedProjects,
        applications: detailedApplications,
        eligiblePrograms: eligiblePrograms,
      };

      return res.status(200).json({
        success: true,
        data: completeDashboard,
      });
    } catch (error) {
      logger.error("Error in getCompleteDashboard controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get financial and material resource needs for a user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserResourceNeeds(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_USAGER_ID",
          message: "UserOrganisation ID is required",
        });
      }

      const resourceNeeds = await DashboardUsagerService.getUserResourceNeeds(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: resourceNeeds,
      });
    } catch (error) {
      logger.error("Error in getUserResourceNeeds controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }

  /**
   * Get the last inclusive confidence index for a user with project and program details
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getLastConfidenceIndex(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_USAGER_ID",
          message: "UserOrganisation ID is required",
        });
      }

      const confidenceIndex =
        await DashboardUsagerService.getLastConfidenceIndex(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: confidenceIndex,
      });
    } catch (error) {
      logger.error("Error in getLastConfidenceIndex controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "en"),
      });
    }
  }
}

module.exports = new DashboardUsagerController();
