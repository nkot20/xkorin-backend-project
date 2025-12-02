const DashboardInstitutionService = require("../services/DashboardInstitutionService");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");

/**
 * Controller class for Dashboard Institution
 * Handles HTTP requests related to institution dashboard
 */
class DashboardInstitutionController {
  /**
   * Get dashboard statistics for an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getDashboardStats(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        logger.error("UserOrganisation ID is required");
        throw new InstitutionNotFoundError();
      }

      const dashboardStats =
        await DashboardInstitutionService.getDashboardStats(userOrganisationId);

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
   * Get detailed programs list for an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramsList(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const programsList = await DashboardInstitutionService.getProgramsList(
        userOrganisationId
      );

      return res.status(200).json({
        success: true,
        data: programsList,
      });
    } catch (error) {
      logger.error("Error in getProgramsList controller:", error);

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
   * Get gender distribution for programs of an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getGenderDistribution(req, res) {
    try {
      const { userOrganisationId } = req.params;
      const { programId } = req.query; // Optional program filter

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const genderDistribution =
        await DashboardInstitutionService.getGenderDistribution(
          userOrganisationId,
          programId
        );

      return res.status(200).json({
        success: true,
        data: genderDistribution,
      });
    } catch (error) {
      logger.error("Error in getGenderDistribution controller:", error);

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
   * Get program status distribution for an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramStatusDistribution(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const statusDistribution =
        await DashboardInstitutionService.getProgramStatusDistribution(
          userOrganisationId
        );

      return res.status(200).json({
        success: true,
        data: statusDistribution,
      });
    } catch (error) {
      logger.error("Error in getProgramStatusDistribution controller:", error);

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
   * Get resources comparison between institution and all Xkorin programs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourcesComparison(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const resourcesComparison =
        await DashboardInstitutionService.getResourcesComparison(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: resourcesComparison,
      });
    } catch (error) {
      logger.error("Error in getResourcesComparison controller:", error);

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
   * Get dashboard overview with program completion score, participants count, and programs count
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getDashboardOverview(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const dashboardOverview =
        await DashboardInstitutionService.getDashboardOverview(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: dashboardOverview,
      });
    } catch (error) {
      logger.error("Error in getDashboardOverview controller:", error);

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
   * Get participants who were not accepted during different phases for "Leave no one behind" analysis
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getLeaveNoOneBehindAnalysis(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const leaveNoOneBehindData =
        await DashboardInstitutionService.getLeaveNoOneBehindAnalysis(
          userOrganisationId
        );

      return res.status(200).json({
        success: true,
        data: leaveNoOneBehindData,
      });
    } catch (error) {
      logger.error("Error in getLeaveNoOneBehindAnalysis controller:", error);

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
   * Get average imprint score for all programs of an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAverageImprintScore(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const averageImprintScore =
        await DashboardInstitutionService.getAverageImprintScore(userOrganisationId);

      return res.status(200).json({
        success: true,
        data: averageImprintScore,
      });
    } catch (error) {
      logger.error("Error in getAverageImprintScore controller:", error);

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
   * Get average global index and its category for an institution
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAverageInstitutionIndex(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const result =
        await DashboardInstitutionService.getAverageInstitutionIndex(
          userOrganisationId
        );

      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      logger.error("Error in getAverageInstitutionIndex controller:", error);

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
   * Get geographic distribution of programs for an institution with filters
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getGeographicDistribution(req, res) {
    try {
      const { userOrganisationId } = req.params;
      const { filter, value } = req.query;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const geographicDistribution =
        await DashboardInstitutionService.getGeographicDistribution(
          userOrganisationId,
          filter,
          value
        );

      return res.status(200).json({
        success: true,
        data: geographicDistribution,
      });
    } catch (error) {
      logger.error("Error in getGeographicDistribution controller:", error);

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
   * Get imprint scores distribution comparing institution vs Xkorin average
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getImprintScoresDistribution(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const imprintScoresDistribution =
        await DashboardInstitutionService.getImprintScoresDistribution(
          userOrganisationId
        );

      return res.status(200).json({
        success: true,
        data: imprintScoresDistribution,
      });
    } catch (error) {
      logger.error("Error in getImprintScoresDistribution controller:", error);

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
   * Get analysis of approved vs rejected resource requests for institution vs Xkorin
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourcesRequestsAnalysis(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        throw new InstitutionNotFoundError();
      }

      const resourcesRequestsAnalysis =
        await DashboardInstitutionService.getResourcesRequestsAnalysis(
          userOrganisationId
        );

      return res.status(200).json({
        success: true,
        data: resourcesRequestsAnalysis,
      });
    } catch (error) {
      logger.error("Error in getResourcesRequestsAnalysis controller:", error);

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

module.exports = new DashboardInstitutionController();
