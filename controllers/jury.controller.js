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
      const { password, confirmPassword } = req.body;

      // Validate password if provided
      if (password && password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Les mots de passe ne correspondent pas",
        });
      }

      if (password && password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Le mot de passe doit contenir au moins 8 caractères",
        });
      }

      const updatedJury = await JuryService.acceptInvitation(token, password);

      res.status(200).json({
        success: true,
        message: "Invitation acceptée avec succès",
        data: updatedJury,
      });
    } catch (error) {
      logger.error("Error in acceptInvitation controller:", error);

      if (error instanceof JuryInvitationNotFoundError) {
        return res.status(404).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "fr"),
        });
      }

      if (error instanceof JuryInvitationAlreadyAcceptedError) {
        return res.status(409).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.headers["accept-language"] || "fr"),
        });
      }

      res.status(500).json({
        success: false,
        message: "Erreur interne du serveur",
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
}

module.exports = new JuryController();
