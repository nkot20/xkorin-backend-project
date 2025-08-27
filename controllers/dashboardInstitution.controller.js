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
}

module.exports = new DashboardInstitutionController();