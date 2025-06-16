const ProgramJuryRepository = require("../repositories/ProgramJuryRepository");
const { JuryRoles } = require("../models/Jury");
const logger = require("../logger");

class JuryPermissionsMiddleware {
  constructor() {
    this.programJuryRepository = new ProgramJuryRepository();
  }

  /**
   * Check if user is jury president for a specific program
   * @param {String} userId - User ID
   * @param {String} programId - Program ID
   * @returns {Promise<Boolean>} Whether user is president
   */
  async isJuryPresident(userId, programId) {
    try {
      const programJuries =
        await this.programJuryRepository.findByUserAndProgram(
          userId,
          programId
        );

      if (!programJuries) {
        return false;
      }

      // Check if user has PRESIDENT role and is active
      return (
        programJuries.roles.includes(JuryRoles.PRESIDENT) &&
        programJuries.isActive &&
        programJuries.invitationAccepted
      );
    } catch (error) {
      logger.error("Error checking jury president status:", error);
      return false;
    }
  }

  /**
   * Middleware to check if authenticated user is jury president for the program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Next middleware function
   */
  requireJuryPresident() {
    return async (req, res, next) => {
      try {
        const userId = req.user?.id;
        const programId = req.params.programId;

        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Authentication required",
          });
        }

        if (!programId) {
          return res.status(400).json({
            success: false,
            message: "Program ID is required",
          });
        }

        const isPresident = await this.isJuryPresident(userId, programId);

        if (!isPresident) {
          return res.status(403).json({
            success: false,
            message:
              "Access denied. Only jury president can perform this action.",
          });
        }

        // Add jury president info to request for use in controllers
        req.juryPresident = {
          userId,
          programId,
        };

        next();
      } catch (error) {
        logger.error("Error in jury president middleware:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error",
        });
      }
    };
  }

  /**
   * Middleware to check if authenticated user is jury member (any role) for the program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Next middleware function
   */
  requireJuryMember() {
    return async (req, res, next) => {
      try {
        const userId = req.user?.id;
        const programId = req.params.programId;

        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Authentication required",
          });
        }

        if (!programId) {
          return res.status(400).json({
            success: false,
            message: "Program ID is required",
          });
        }

        const programJury =
          await this.programJuryRepository.findByUserAndProgram(
            userId,
            programId
          );

        if (
          !programJury ||
          !programJury.isActive ||
          !programJury.invitationAccepted
        ) {
          return res.status(403).json({
            success: false,
            message:
              "Access denied. Only active jury members can perform this action.",
          });
        }

        // Add jury member info to request for use in controllers
        req.juryMember = {
          userId,
          programId,
          roles: programJury.roles,
          isPresident: programJury.roles.includes(JuryRoles.PRESIDENT),
        };

        next();
      } catch (error) {
        logger.error("Error in jury member middleware:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error",
        });
      }
    };
  }

  /**
   * Middleware to check if authenticated user is jury president OR has specific permission
   * @param {Array} allowedRoles - Array of allowed roles besides PRESIDENT
   * @returns {Function} Middleware function
   */
  requireJuryPermission(allowedRoles = []) {
    return async (req, res, next) => {
      try {
        const userId = req.user?.id;
        const programId = req.params.programId;

        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Authentication required",
          });
        }

        if (!programId) {
          return res.status(400).json({
            success: false,
            message: "Program ID is required",
          });
        }

        const programJury =
          await this.programJuryRepository.findByUserAndProgram(
            userId,
            programId
          );

        if (
          !programJury ||
          !programJury.isActive ||
          !programJury.invitationAccepted
        ) {
          return res.status(403).json({
            success: false,
            message:
              "Access denied. Only active jury members can perform this action.",
          });
        }

        // Check if user is president or has allowed role
        const isPresident = programJury.roles.includes(JuryRoles.PRESIDENT);
        const hasAllowedRole = allowedRoles.some((role) =>
          programJury.roles.includes(role)
        );

        if (!isPresident && !hasAllowedRole) {
          return res.status(403).json({
            success: false,
            message: "Access denied. Insufficient permissions.",
          });
        }

        // Add jury member info to request for use in controllers
        req.juryMember = {
          userId,
          programId,
          roles: programJury.roles,
          isPresident,
        };

        next();
      } catch (error) {
        logger.error("Error in jury permission middleware:", error);
        return res.status(500).json({
          success: false,
          message: "Internal server error",
        });
      }
    };
  }
}

module.exports = new JuryPermissionsMiddleware();
