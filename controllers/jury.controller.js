const JuryService = require("../services/JuryService");
const logger = require("../logger");
const {
  JuryNotFoundError,
  JuryCreationFailedError,
  JuryAlreadyExistsError,
  JuryInvitationNotFoundError,
  JuryInvitationAlreadyAcceptedError,
} = require("../exceptions/jury");

class JuryController {
  /**
   * Add a jury member to a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async addJuryMember(req, res) {
    try {
      const { programId } = req.params;
      const juryData = { ...req.body, programId, language: req.lang };
      const currentUserId = req.user?.id;

      const juryMember = await JuryService.addJuryMember(
        juryData,
        currentUserId
      );

      return res.status(201).json({
        success: true,
        message: "Jury member added successfully",
        data: juryMember,
      });
    } catch (error) {
      logger.error("Error in addJuryMember controller:", error);

      if (error instanceof JuryAlreadyExistsError) {
        return res.status(409).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      if (error instanceof JuryCreationFailedError) {
        return res.status(400).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Get all jury members for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getJuryMembersByProgram(req, res) {
    try {
      const { programId } = req.params;

      const result = await JuryService.getJuryMembersByProgram(programId);

      res.status(200).json({
        success: true,
        message: "Jury members retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in getJuryMembersByProgram controller:", error);

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Update a jury member
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateJuryMember(req, res) {
    try {
      const { juryId } = req.params;
      const updateData = req.body;

      const updatedJury = await JuryService.updateJuryMember(
        juryId,
        updateData
      );

      res.status(200).json({
        success: true,
        message: "Jury member updated successfully",
        data: updatedJury,
      });
    } catch (error) {
      logger.error("Error in updateJuryMember controller:", error);

      if (error instanceof JuryNotFoundError) {
        return res.status(error.statusCode).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Remove a jury member
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async removeJuryMember(req, res) {
    try {
      const { juryId } = req.params;

      await JuryService.removeJuryMember(juryId);

      res.status(200).json({
        success: true,
        message: "Jury member removed successfully",
      });
    } catch (error) {
      logger.error("Error in removeJuryMember controller:", error);

      if (error instanceof JuryNotFoundError) {
        return res.status(error.statusCode).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Get a jury member by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getJuryMemberById(req, res) {
    try {
      const { juryId } = req.params;

      const juryMember = await JuryService.getJuryMemberById(juryId);

      res.status(200).json({
        success: true,
        message: "Jury member retrieved successfully",
        data: juryMember,
      });
    } catch (error) {
      logger.error("Error in getJuryMemberById controller:", error);

      if (error instanceof JuryNotFoundError) {
        return res.status(error.statusCode).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Accept jury invitation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async acceptInvitation(req, res) {
    try {
      const { token } = req.params;

      const updatedJury = await JuryService.acceptInvitation(token);

      res.status(200).json({
        success: true,
        message: "Invitation accepted successfully",
        data: updatedJury,
      });
    } catch (error) {
      logger.error("Error in acceptInvitation controller:", error);

      if (error instanceof JuryInvitationNotFoundError) {
        return res.status(404).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      if (error instanceof JuryInvitationAlreadyAcceptedError) {
        return res.status(409).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Resend invitation to jury member
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async resendInvitation(req, res) {
    try {
      const { juryId } = req.params;

      const updatedJury = await JuryService.resendInvitation(juryId, req.lang);

      res.status(200).json({
        success: true,
        message: "Invitation resent successfully",
        data: updatedJury,
      });
    } catch (error) {
      logger.error("Error in resendInvitation controller:", error);

      if (error instanceof JuryNotFoundError) {
        return res.status(error.statusCode).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      if (error instanceof JuryInvitationAlreadyAcceptedError) {
        return res.status(error.statusCode).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Get active jury members for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getActiveJuryMembers(req, res) {
    try {
      const { programId } = req.params;

      const activeMembers = await JuryService.getActiveJuryMembers(programId);

      res.status(200).json({
        success: true,
        message: "Active jury members retrieved successfully",
        data: activeMembers,
      });
    } catch (error) {
      logger.error("Error in getActiveJuryMembers controller:", error);

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Deactivate all jury members for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deactivateJuryForProgram(req, res) {
    try {
      const { programId } = req.params;

      const result = await JuryService.deactivateJuryForProgram(programId);

      res.status(200).json({
        success: true,
        message: "Jury deactivated successfully for program",
        data: result,
      });
    } catch (error) {
      logger.error("Error in deactivateJuryForProgram controller:", error);

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  /**
   * Get projects for selection evaluation by jury
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsForSelection(req, res) {
    try {
      const { programId } = req.params;
      const language = req.lang || req.headers["accept-language"] || "fr";

      logger.info(
        `Jury requesting projects for selection in program: ${programId}`
      );

      const result = await JuryService.getProjectsForSelection(
        programId,
        language
      );

      return res.status(200).json({
        success: true,
        message: "Projects for selection retrieved successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in getProjectsForSelection controller:", error);
      return res.status(500).json({
        success: false,
        message: "Error retrieving projects for selection",
        error: error.message,
      });
    }
  }

  /**
   * Get assessment criteria options
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAssessmentCriteriaOptions(req, res) {
    try {
      const language = req.lang || req.headers["accept-language"] || "fr";

      logger.info("Jury requesting assessment criteria options");

      const result = await JuryService.getAssessmentCriteriaOptions(language);

      return res.status(200).json({
        success: true,
        message: "Assessment criteria options retrieved successfully",
        data: result.data,
        totalCount: result.totalCount,
      });
    } catch (error) {
      logger.error("Error in getAssessmentCriteriaOptions controller:", error);
      return res.status(500).json({
        success: false,
        message: "Error retrieving assessment criteria options",
        error: error.message,
      });
    }
  }

  /**
   * Get detailed information about a specific project for jury evaluation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectDetailForSelection(req, res) {
    try {
      const { programId, projectId } = req.params;
      const language = req.lang || req.headers["accept-language"] || "fr";

      logger.info(
        `Jury requesting project detail: project ${projectId} in program ${programId}`
      );

      const result = await JuryService.getProjectDetailForSelection(
        programId,
        projectId,
        language
      );

      return res.status(200).json({
        success: true,
        message: "Project detail retrieved successfully",
        data: result.data,
      });
    } catch (error) {
      logger.error("Error in getProjectDetailForSelection controller:", error);

      if (
        error.message.includes("not found") ||
        error.message.includes("not in selection")
      ) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Error retrieving project detail",
        error: error.message,
      });
    }
  }

  /**
   * Get programs for a specific jury member
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramsForJury(req, res) {
    try {
      const { juryId } = req.params;

      const programs = await JuryService.getProgramsForJury(juryId);

      res.status(200).json({
        success: true,
        message: "Programs retrieved successfully",
        data: programs,
        count: programs.length,
      });
    } catch (error) {
      logger.error("Error in getProgramsForJury controller:", error);

      if (error instanceof JuryNotFoundError) {
        return res.status(404).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "en"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
}

module.exports = new JuryController();
