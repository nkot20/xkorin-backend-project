const DashboardInstitutionService = require("../services/DashboardInstitutionService");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");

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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const dashboardStats = await DashboardInstitutionService.getDashboardStats(institutionId);

      return res.status(200).json({
        success: true,
        data: dashboardStats
      });

    } catch (error) {
      logger.error("Error in getDashboardStats controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const programsList = await DashboardInstitutionService.getProgramsList(institutionId);

      return res.status(200).json({
        success: true,
        data: programsList
      });

    } catch (error) {
      logger.error("Error in getProgramsList controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      const { programId } = req.query; // Optional program filter
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const genderDistribution = await DashboardInstitutionService.getGenderDistribution(institutionId, programId);

      return res.status(200).json({
        success: true,
        data: genderDistribution
      });

    } catch (error) {
      logger.error("Error in getGenderDistribution controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
      });
    }
  }

  /**
   * Get program status comparison with planned vs actual numbers
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramStatusComparison(req, res) {
    try {
      const { date, institutionId } = req.query;
      
      if (!date) {
        return res.status(400).json({
          success: false,
          code: "MISSING_DATE",
          message: "Date parameter is required"
        });
      }

      const statusComparison = await DashboardInstitutionService.getProgramStatusComparison(date, institutionId);

      return res.status(200).json(statusComparison);

    } catch (error) {
      logger.error("Error in getProgramStatusComparison controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const statusDistribution = await DashboardInstitutionService.getProgramStatusDistribution(institutionId);

      return res.status(200).json({
        success: true,
        data: statusDistribution
      });

    } catch (error) {
      logger.error("Error in getProgramStatusDistribution controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const resourcesComparison = await DashboardInstitutionService.getResourcesComparison(institutionId);

      return res.status(200).json({
        success: true,
        data: resourcesComparison
      });

    } catch (error) {
      logger.error("Error in getResourcesComparison controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const dashboardOverview = await DashboardInstitutionService.getDashboardOverview(institutionId);

      return res.status(200).json({
        success: true,
        data: dashboardOverview
      });

    } catch (error) {
      logger.error("Error in getDashboardOverview controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const leaveNoOneBehindData = await DashboardInstitutionService.getLeaveNoOneBehindAnalysis(institutionId);

      return res.status(200).json({
        success: true,
        data: leaveNoOneBehindData
      });

    } catch (error) {
      logger.error("Error in getLeaveNoOneBehindAnalysis controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const averageImprintScore = await DashboardInstitutionService.getAverageImprintScore(institutionId);

      return res.status(200).json({
        success: true,
        data: averageImprintScore
      });

    } catch (error) {
      logger.error("Error in getAverageImprintScore controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;

      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required",
        });
      }

      const result = await DashboardInstitutionService.getAverageInstitutionIndex(
        institutionId
      );

      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      logger.error("Error in getAverageInstitutionIndex controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr"),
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
      const { institutionId } = req.params;
      const { filter, value } = req.query;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const geographicDistribution = await DashboardInstitutionService.getGeographicDistribution(institutionId, filter, value);

      return res.status(200).json({
        success: true,
        data: geographicDistribution
      });

    } catch (error) {
      logger.error("Error in getGeographicDistribution controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const imprintScoresDistribution = await DashboardInstitutionService.getImprintScoresDistribution(institutionId);

      return res.status(200).json({
        success: true,
        data: imprintScoresDistribution
      });

    } catch (error) {
      logger.error("Error in getImprintScoresDistribution controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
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
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required"
        });
      }

      const resourcesRequestsAnalysis = await DashboardInstitutionService.getResourcesRequestsAnalysis(institutionId);

      return res.status(200).json({
        success: true,
        data: resourcesRequestsAnalysis
      });

    } catch (error) {
      logger.error("Error in getResourcesRequestsAnalysis controller:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang || "fr")
      });
    }
  }
}

module.exports = new DashboardInstitutionController();
