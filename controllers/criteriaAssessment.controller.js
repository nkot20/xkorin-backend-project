const {
  CriteriaAssessmentService,
} = require("../services/CriteriaAssessmentService");
const CriteriaNotFoundError = require("../exceptions/criteria/CriteriaNotFoundError");
const CriteriaAlreadyExistsError = require("../exceptions/criteria/CriteriaAlreadyExistsError");
const InvalidOptionError = require("../exceptions/criteria/InvalidOptionError");
const UnauthorizedCriteriaAccessError = require("../exceptions/criteria/UnauthorizedCriteriaAccessError");
const CustomError = require("../exceptions/CustomError");
const ProgramNotFoundError =
  require("../services/CriteriaAssessmentService").ProgramNotFoundError;
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");

class CriteriaAssessmentController {
  /**
   * Get all criteria assessments for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCriteriaByProgram(req, res) {
    try {
      const { programId } = req.params;
      const userId = req.user?.id;
      const lang = req.lang || "fr";

      const result = await CriteriaAssessmentService.getCriteriaByProgram(
        programId,
        userId,
        lang
      );

      return res.status(200).json({
        success: true,
        message: "Assessment criteria retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in getCriteriaByProgram controller:", error);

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
   * Get specific criteria assessment by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCriteriaById(req, res) {
    try {
      const { criteriaId } = req.params;
      const userId = req.user?.id;
      const lang = req.lang || "fr";

      const criteria = await CriteriaAssessmentService.getCriteriaById(
        criteriaId,
        userId,
        lang
      );

      return res.status(200).json({
        success: true,
        message: "Assessment criteria retrieved successfully",
        data: criteria,
      });
    } catch (error) {
      logger.error("Error in getCriteriaById controller:", error);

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
   * Create a new criteria assessment (jury president only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createCriteria(req, res) {
    try {
      const { programId } = req.params;
      const criteriaData = req.body;
      const userId = req.user?.id;

      const createdCriteria = await CriteriaAssessmentService.createCriteria(
        programId,
        criteriaData,
        userId
      );

      return res.status(201).json({
        success: true,
        message: "Assessment criteria created successfully",
        data: createdCriteria,
      });
    } catch (error) {
      logger.error("Error in createCriteria controller:", error);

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
   * Update criteria assessment (jury president only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateCriteria(req, res) {
    try {
      const { criteriaId } = req.params;
      const updateData = req.body;
      const userId = req.user?.id;

      const updatedCriteria = await CriteriaAssessmentService.updateCriteria(
        criteriaId,
        updateData,
        userId
      );

      return res.status(200).json({
        success: true,
        message: "Assessment criteria updated successfully",
        data: updatedCriteria,
      });
    } catch (error) {
      logger.error("Error in updateCriteria controller:", error);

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
   * Delete criteria assessment (jury president only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteCriteria(req, res) {
    try {
      const { criteriaId } = req.params;
      const userId = req.user?.id;

      const result = await CriteriaAssessmentService.deleteCriteria(
        criteriaId,
        userId
      );

      return res.status(200).json({
        success: true,
        message: result.message,
        data: result.deletedCriteria,
      });
    } catch (error) {
      logger.error("Error in deleteCriteria controller:", error);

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
   * Bulk create criteria assessments (jury president only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async bulkCreateCriteria(req, res) {
    try {
      const { programId } = req.params;
      const criteriaArray = req.body.criteria || req.body; // Support both formats
      const userId = req.user?.id;

      if (!Array.isArray(criteriaArray)) {
        return res.status(400).json({
          success: false,
          message: "Criteria data must be an array",
        });
      }

      const result = await CriteriaAssessmentService.bulkCreateCriteria(
        programId,
        criteriaArray,
        userId
      );

      const statusCode = result.errorCount > 0 ? 207 : 201; // 207 Multi-Status if partial success

      return res.status(statusCode).json({
        success: true,
        message: `Bulk creation completed: ${result.createdCount} created, ${result.errorCount} errors`,
        data: result,
      });
    } catch (error) {
      logger.error("Error in bulkCreateCriteria controller:", error);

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
   * Get criteria statistics for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCriteriaStats(req, res) {
    try {
      const { programId } = req.params;
      const userId = req.user?.id;
      const lang = req.lang || "fr";

      const stats = await CriteriaAssessmentService.getCriteriaStats(
        programId,
        userId,
        lang
      );

      return res.status(200).json({
        success: true,
        message: "Assessment criteria statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      logger.error("Error in getCriteriaStats controller:", error);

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

module.exports = new CriteriaAssessmentController();
