const { ProgramJury, JuryRoles } = require("../models/ProgramJury");
const mongoose = require("mongoose");
const logger = require("../logger");

class ProgramJuryRepository {
  /**
   * Create a new program jury association
   * @param {Object} programJuryData - The program jury data
   * @returns {Promise<Object>} The created program jury
   */
  async create(programJuryData) {
    try {
      const programJury = new ProgramJury(programJuryData);
      const savedProgramJury = await programJury.save();
      return await this.findById(savedProgramJury._id);
    } catch (error) {
      logger.error("Error creating program jury:", error);
      throw error;
    }
  }

  /**
   * Find program jury by ID
   * @param {String} programJuryId - The program jury ID
   * @returns {Promise<Object|null>} The program jury or null
   */
  async findById(programJuryId) {
    try {
      return await ProgramJury.findById(programJuryId)
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding program jury by ID:", error);
      throw error;
    }
  }

  /**
   * Find program jury by jury and program
   * @param {String} juryId - The jury ID
   * @param {String} programId - The program ID
   * @returns {Promise<Object|null>} The program jury or null
   */
  async findByJuryAndProgram(juryId, programId) {
    try {
      return await ProgramJury.findOne({ juryId, programId })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding program jury by jury and program:", error);
      throw error;
    }
  }

  /**
   * Find program jury by user and program (via jury lookup)
   * @param {String} userId - The user ID
   * @param {String} programId - The program ID
   * @returns {Promise<Object|null>} The program jury or null
   */
  async findByUserAndProgram(userId, programId) {
    try {
      // First, find the jury by userId
      const Jury = require("../models/Jury").Jury;
      const jury = await Jury.findOne({ userId }).lean();

      if (!jury) {
        return null;
      }

      // Then find the ProgramJury by juryId and programId
      return await ProgramJury.findOne({
        juryId: jury._id,
        programId: programId,
      })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding program jury by user and program:", error);
      throw error;
    }
  }

  /**
   * Find all program juries for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of program juries
   */
  async findByProgramId(programId) {
    try {
      return await ProgramJury.find({ programId })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error finding program juries by program:", error);
      throw error;
    }
  }

  /**
   * Find all program juries by jury ID
   * @param {String} juryId - The jury ID
   * @returns {Promise<Array>} List of program juries with populated program details
   */
  async findByJuryId(juryId) {
    try {
      return await ProgramJury.find({ juryId })
        .populate("programId")
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email",
          },
        })
        .sort({ createdAt: -1 });
    } catch (error) {
      logger.error("Error finding program juries by jury ID:", error);
      throw error;
    }
  }

  /**
   * Get active program juries for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of active program juries
   */
  async getActiveForProgram(programId) {
    try {
      return await ProgramJury.getActiveJuriesForProgram(programId);
    } catch (error) {
      logger.error("Error getting active program juries:", error);
      throw error;
    }
  }

  /**
   * Find active program juries for a program (for role validation)
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of active program juries
   */
  async findActiveByProgram(programId) {
    try {
      const now = new Date();
      return await ProgramJury.find({
        programId: programId,
        isActive: true,
        activationDate: { $lte: now },
        expirationDate: { $gte: now },
      })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status isValided",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error finding active program juries:", error);
      throw error;
    }
  }

  /**
   * Find all program juries for a program (with populate)
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of all program juries
   */
  async findByProgram(programId) {
    try {
      return await ProgramJury.find({ programId })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status isValided",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error finding program juries by program:", error);
      throw error;
    }
  }

  /**
   * Get program juries by role
   * @param {String} programId - The program ID
   * @param {String} role - The role to filter by
   * @returns {Promise<Array>} Array of program juries with specified role
   */
  async getByProgramAndRole(programId, role) {
    try {
      const now = new Date();
      return await ProgramJury.find({
        programId: programId,
        roles: { $in: [role] }, // Change to support array of roles
        isActive: true,
        activationDate: { $lte: now },
        expirationDate: { $gte: now },
      })
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error getting program juries by role:", error);
      throw error;
    }
  }

  /**
   * Update program jury
   * @param {String} programJuryId - The program jury ID
   * @param {Object} updateData - The update data
   * @returns {Promise<Object>} The updated program jury
   */
  async update(programJuryId, updateData) {
    try {
      const updatedProgramJury = await ProgramJury.findByIdAndUpdate(
        programJuryId,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      )
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status",
          },
        })
        .populate("programId", "name code startDate endDate status");

      return updatedProgramJury;
    } catch (error) {
      logger.error("Error updating program jury:", error);
      throw error;
    }
  }

  /**
   * Delete program jury
   * @param {String} programJuryId - The program jury ID
   * @returns {Promise<Object>} The deletion result
   */
  async delete(programJuryId) {
    try {
      return await ProgramJury.findByIdAndDelete(programJuryId);
    } catch (error) {
      logger.error("Error deleting program jury:", error);
      throw error;
    }
  }

  /**
   * Deactivate program juries by program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} The update result
   */
  async deactivateByProgram(programId) {
    try {
      return await ProgramJury.updateMany(
        { programId: programId },
        { isActive: false }
      );
    } catch (error) {
      logger.error("Error deactivating program juries:", error);
      throw error;
    }
  }

  /**
   * Cleanup expired access
   * @returns {Promise<Object>} The cleanup result
   */
  async cleanupExpiredAccess() {
    try {
      return await ProgramJury.cleanupExpiredAccess();
    } catch (error) {
      logger.error("Error cleaning up expired access:", error);
      throw error;
    }
  }

  /**
   * Get program jury statistics for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} Program jury statistics
   */
  async getStats(programId) {
    try {
      const stats = await ProgramJury.aggregate([
        {
          $match: {
            programId: mongoose.Types.ObjectId(programId),
            isActive: true,
          },
        },
        {
          $group: {
            _id: null,
            totalMembers: { $sum: 1 },
            presidents: {
              $sum: {
                $cond: {
                  if: { $in: [JuryRoles.PRESIDENT, "$roles"] },
                  then: 1,
                  else: 0,
                },
              },
            },
            rapporteurs: {
              $sum: {
                $cond: {
                  if: { $in: [JuryRoles.REPORTER, "$roles"] },
                  then: 1,
                  else: 0,
                },
              },
            },
            EVALUATORs: {
              $sum: {
                $cond: {
                  if: { $in: [JuryRoles.EVALUATOR, "$roles"] },
                  then: 1,
                  else: 0,
                },
              },
            },
            validAccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      "$isActive",
                      { $lte: ["$activationDate", new Date()] },
                      { $gte: ["$expirationDate", new Date()] },
                    ],
                  },
                  then: 1,
                  else: 0,
                },
              },
            },
            expiredAccess: {
              $sum: {
                $cond: {
                  if: { $lt: ["$expirationDate", new Date()] },
                  then: 1,
                  else: 0,
                },
              },
            },
          },
        },
      ]);

      return stats.length > 0
        ? stats[0]
        : {
            totalMembers: 0,
            presidents: 0,
            rapporteurs: 0,
            EVALUATORs: 0,
            validAccess: 0,
            expiredAccess: 0,
          };
    } catch (error) {
      logger.error("Error getting program jury stats:", error);
      throw error;
    }
  }

  /**
   * Find program jury by invitation token
   * @param {String} token - The invitation token
   * @returns {Promise<Object|null>} The program jury or null
   */
  async findByInvitationToken(token) {
    try {
      return await ProgramJury.findByInvitationToken(token);
    } catch (error) {
      logger.error("Error finding program jury by invitation token:", error);
      throw error;
    }
  }

  /**
   * Accept invitation for program jury
   * @param {String} programJuryId - The program jury ID
   * @returns {Promise<Object>} The updated program jury
   */
  async acceptInvitation(programJuryId) {
    try {
      const programJury = await ProgramJury.findById(programJuryId)
        .populate({
          path: "juryId",
          populate: {
            path: "userId",
            select: "name email mobile_no status keycloakId",
          },
        })
        .populate("programId", "name code startDate endDate status");

      if (!programJury) {
        throw new Error("Program jury not found");
      }

      return await programJury.acceptInvitation();
    } catch (error) {
      logger.error("Error accepting invitation:", error);
      throw error;
    }
  }

  /**
   * Update invitation token for program jury
   * @param {String} programJuryId - The program jury ID
   * @param {String} invitationToken - The new invitation token
   * @returns {Promise<Object>} The updated program jury
   */
  async updateInvitationToken(programJuryId, invitationToken) {
    try {
      return await this.update(programJuryId, {
        invitationToken,
        invitationSentAt: new Date(),
      });
    } catch (error) {
      logger.error("Error updating invitation token:", error);
      throw error;
    }
  }
}

module.exports = ProgramJuryRepository;
