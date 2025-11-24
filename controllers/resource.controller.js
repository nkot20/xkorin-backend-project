const ResourceService = require("../services/ResourceService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

const DEFAULT_LANG = "fr";
const INTERNAL_ERROR_MESSAGES = {
  en: "Internal server error",
  fr: "Erreur interne du serveur",
};

const getRequestLanguage = (req) => req?.lang || DEFAULT_LANG;
const getInternalServerErrorPayload = (lang = DEFAULT_LANG) => ({
  code: "INTERNAL_SERVER_ERROR",
  message:
    INTERNAL_ERROR_MESSAGES[lang] || INTERNAL_ERROR_MESSAGES[DEFAULT_LANG],
});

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

      logger.info(
        `Retrieving allocated/estimated ratio for programProject: ${programProjectId}`
      );

      const ratio = await ResourceService.getAllocatedToEstimatedRatio(
        programProjectId
      );

      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Allocated/estimated ratio retrieved successfully",
      });
    } catch (error) {
      logger.error(`Error in getAllocatedToEstimatedRatio: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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

      logger.info(
        `Retrieving allocated/audited ratio for programProject: ${programProjectId}`
      );

      const ratio = await ResourceService.getAllocatedToAuditedRatio(
        programProjectId
      );

      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Allocated/audited ratio retrieved successfully",
      });
    } catch (error) {
      logger.error(`Error in getAllocatedToAuditedRatio: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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

      logger.info(
        `Retrieving cumulative financial needs for program: ${programId}`
      );

      const cumulativeNeeds =
        await ResourceService.getCumulativeFinancialNeedsByProgramId(programId);

      return res.status(200).json({
        success: true,
        data: cumulativeNeeds,
        message: "Cumulative financial needs retrieved successfully",
      });
    } catch (error) {
      logger.error(
        `Error in getCumulativeFinancialNeedsByProgramId: ${error.stack}`
      );

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
        });
      }
    }
  }

  /**
   * Get resource ratios (allowed/estimated and allowed/audited) for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramResourceRatios(req, res) {
    try {
      const { programId } = req.params;
      const lang = getRequestLanguage(req);

      logger.info(`Retrieving resource ratios for program: ${programId}`);

      const ratiosData = await ResourceService.getProgramResourceRatios(
        programId
      );

      return res.status(200).json({
        success: true,
        data: ratiosData,
        message: "Resource ratios retrieved successfully",
      });
    } catch (error) {
      const lang = getRequestLanguage(req);
      logger.error(`Error in getProgramResourceRatios: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message:
            typeof error.getMessage === "function"
              ? error.getMessage(lang)
              : error.message,
        });
      } else {
        const internalError = getInternalServerErrorPayload(lang);
        return res.status(500).json({
          success: false,
          code: internalError.code,
          message: internalError.message,
        });
      }
    }
  }

  /**
   * Submit resource needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async submitResourceNeeds(req, res) {
    try {
      const payload = req.body;

      // Validation of required data
      if (
        !payload.programProjectId ||
        !payload.variableId ||
        !payload.resourceType
      ) {
        return res.status(400).json({
          success: false,
          message:
            "The programProjectId, variableId and resourceType fields are required",
        });
      }

      // Remove imprintId from payload if provided (we'll get it from the variable)
      if (payload.imprintId) {
        delete payload.imprintId;
        logger.info(
          "Removed imprintId from payload - will be retrieved from variable"
        );
      }

      const result = await ResourceService.submitResourceNeeds(payload);

      return res.status(201).json({
        success: true,
        message: "Resource needs submitted successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in submitResourceNeeds: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Get all resource needs for a program (all projects in the program)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourcesByProgram(req, res) {
    try {
      const { programId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      if (!programId) {
        return res.status(400).json({
          success: false,
          message: "programId is required",
        });
      }

      const result = await ResourceService.getResourcesByProgram(programId, {
        page: parseInt(page),
        limit: parseInt(limit),
      });

      return res.status(200).json({
        success: true,
        message: "Resources retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      logger.error(`Error in getResourcesByProgram: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Get resource needs for a program project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourceNeeds(req, res) {
    try {
      const { programProjectId } = req.params;

      if (!programProjectId) {
        return res.status(400).json({
          success: false,
          message: "programProjectId is required",
        });
      }

      const result = await ResourceService.getResourceNeeds(programProjectId);

      return res.status(200).json({
        success: true,
        message: "Resource needs retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in getResourceNeeds: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Get resource needs by variable
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourceNeedsByVariable(req, res) {
    try {
      const { programProjectId, variableId } = req.params;

      if (!programProjectId || !variableId) {
        return res.status(400).json({
          success: false,
          message: "programProjectId and variableId are required",
        });
      }

      const result = await ResourceService.getResourceNeedsByVariable(
        programProjectId,
        variableId
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Resource needs not found for this variable",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Resource needs retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in getResourceNeedsByVariable: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Update resource needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateResourceNeeds(req, res) {
    try {
      const { programProjectId, variableId } = req.params;
      const payload = {
        ...req.body,
        programProjectId,
        variableId,
      };

      const result = await ResourceService.submitResourceNeeds(payload);

      return res.status(200).json({
        success: true,
        message: "Resource needs updated successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in updateResourceNeeds: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Delete resource needs by variable
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteResourceNeedsByVariable(req, res) {
    try {
      const { programProjectId, variableId } = req.params;

      if (!programProjectId || !variableId) {
        return res.status(400).json({
          success: false,
          message: "programProjectId and variableId are required",
        });
      }

      const result = await ResourceService.deleteResourceNeedsByVariable(
        programProjectId,
        variableId
      );

      return res.status(200).json({
        success: true,
        message: "Resource needs deleted successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in deleteResourceNeedsByVariable: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Get all resources created by a user through their organization projects
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourcesByUser(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20, includeExams = false } = req.query;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "userId is required",
        });
      }

      const result = await ResourceService.getResourcesByUser(userId, {
        page: parseInt(page),
        limit: parseInt(limit),
        includeExams: includeExams === "true" || includeExams === true,
      });

      return res.status(200).json({
        success: true,
        message: "User resources retrieved successfully",
        data: result.data,
        pagination: result.pagination,
        summary: result.summary,
      });
    } catch (error) {
      logger.error(`Error in getResourcesByUser: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * Get resource ratios evolution over the last 12 months for a program vs global average
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourceRatiosEvolution(req, res) {
    try {
      const { programId } = req.params;
      const lang = getRequestLanguage(req);

      logger.info(
        `Retrieving resource ratios evolution for program: ${programId}`
      );

      const evolutionData = await ResourceService.getResourceRatiosEvolution(
        programId
      );

      return res.status(200).json({
        success: true,
        data: evolutionData,
        message: "Resource ratios evolution retrieved successfully",
      });
    } catch (error) {
      const lang = getRequestLanguage(req);
      logger.error(`Error in getResourceRatiosEvolution: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message:
            typeof error.getMessage === "function"
              ? error.getMessage(lang)
              : error.message,
        });
      } else {
        const internalError = getInternalServerErrorPayload(lang);
        return res.status(500).json({
          success: false,
          code: internalError.code,
          message: internalError.message,
        });
      }
    }
  }
}

module.exports = new ResourceController();
