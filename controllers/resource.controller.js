const ResourceService = require("../services/ResourceService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

/**
 * Controller for resource-related operations
 */
class ResourceController {
  /**
   * Get the ratio between allocated amount and estimated needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllocatedToEstimatedRatio(req, res) {
    try {
      const { programProjectId } = req.params;
      
      logger.info(`Retrieving allocated/estimated ratio for programProject: ${programProjectId}`);
      
      const ratio = await ResourceService.getAllocatedToEstimatedRatio(programProjectId);
      
      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Allocated/estimated ratio retrieved successfully"
      });
      
    } catch (error) {
      logger.error(`Error in getAllocatedToEstimatedRatio: ${error.stack}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr")
        });
      }
    }
  }

  /**
   * Get the ratio between allocated amount and audited resources
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllocatedToAuditedRatio(req, res) {
    try {
      const { programProjectId } = req.params;
      
      logger.info(`Retrieving allocated/audited ratio for programProject: ${programProjectId}`);
      
      const ratio = await ResourceService.getAllocatedToAuditedRatio(programProjectId);
      
      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Allocated/audited ratio retrieved successfully"
      });
      
    } catch (error) {
      logger.error(`Error in getAllocatedToAuditedRatio: ${error.stack}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr")
        });
      }
    }
  }

  /**
   * Get cumulative financial needs for all projects in a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCumulativeFinancialNeedsByProgramId(req, res) {
    try {
      const { programId } = req.params;
      
      logger.info(`Retrieving cumulative financial needs for program: ${programId}`);
      
      const cumulativeNeeds = await ResourceService.getCumulativeFinancialNeedsByProgramId(programId);
      
      return res.status(200).json({
        success: true,
        data: cumulativeNeeds,
        message: "Cumulative financial needs retrieved successfully"
      });
      
    } catch (error) {
      logger.error(`Error in getCumulativeFinancialNeedsByProgramId: ${error.stack}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr")
        });
      }
    }
  }
}

module.exports = new ResourceController(); 