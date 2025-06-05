const { Jury, JuryRoles } = require("../models/Jury");
const User = require("../models/User");
const mongoose = require("mongoose");
const logger = require("../logger");

class JuryRepository {
  /**
   * Create a new jury member
   * @param {Object} juryData - The jury data
   * @returns {Promise<Object>} The created jury member
   */
  async create(juryData) {
    try {
      const jury = new Jury(juryData);
      const savedJury = await jury.save();
      return await this.findById(savedJury._id);
    } catch (error) {
      logger.error("Error creating jury member:", error);
      throw error;
    }
  }

  /**
   * Find jury member by ID
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findById(juryId) {
    try {
      return await Jury.findById(juryId)
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding jury member by ID:", error);
      throw error;
    }
  }

  /**
   * Find all jury members for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of jury members
   */
  async findByProgramId(programId) {
    try {
      return await Jury.find({ programId })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error finding jury members by program:", error);
      throw error;
    }
  }

  /**
   * Find jury member by user and program
   * @param {String} userId - The user ID
   * @param {String} programId - The program ID
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findByUserAndProgram(userId, programId) {
    try {
      return await Jury.findOne({ userId, programId })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding jury member by user and program:", error);
      throw error;
    }
  }

  /**
   * Update jury member
   * @param {String} juryId - The jury ID
   * @param {Object} updateData - The update data
   * @returns {Promise<Object>} The updated jury member
   */
  async update(juryId, updateData) {
    try {
      const updatedJury = await Jury.findByIdAndUpdate(juryId, updateData, {
        new: true,
        runValidators: true,
      })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status");

      return updatedJury;
    } catch (error) {
      logger.error("Error updating jury member:", error);
      throw error;
    }
  }

  /**
   * Delete jury member
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object>} The deletion result
   */
  async delete(juryId) {
    try {
      return await Jury.findByIdAndDelete(juryId);
    } catch (error) {
      logger.error("Error deleting jury member:", error);
      throw error;
    }
  }

  /**
   * Find jury member by invitation token
   * @param {String} token - The invitation token
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findByInvitationToken(token) {
    try {
      return await Jury.findOne({ invitationToken: token })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .lean();
    } catch (error) {
      logger.error("Error finding jury member by invitation token:", error);
      throw error;
    }
  }

  /**
   * Accept invitation
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object>} The updated jury member
   */
  async acceptInvitation(juryId) {
    try {
      const updatedJury = await Jury.findByIdAndUpdate(
        juryId,
        {
          invitationAccepted: true,
          invitationAcceptedAt: new Date(),
          invitationToken: null, // Clear the token after acceptance
        },
        { new: true }
      )
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status");

      return updatedJury;
    } catch (error) {
      logger.error("Error accepting invitation:", error);
      throw error;
    }
  }

  /**
   * Get jury statistics for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} Jury statistics
   */
  async getJuryStats(programId) {
    try {
      const stats = await Jury.aggregate([
        {
          $match: { programId: require("mongoose").Types.ObjectId(programId) },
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
                  if: { $in: [JuryRoles.RAPPORTEUR, "$roles"] },
                  then: 1,
                  else: 0,
                },
              },
            },
            evaluateurs: {
              $sum: {
                $cond: {
                  if: { $in: [JuryRoles.EVALUATEUR, "$roles"] },
                  then: 1,
                  else: 0,
                },
              },
            },
            activeMembers: {
              $sum: {
                $cond: { if: "$isActive", then: 1, else: 0 },
              },
            },
            invitationsSent: {
              $sum: {
                $cond: { if: "$invitationSent", then: 1, else: 0 },
              },
            },
            invitationsAccepted: {
              $sum: {
                $cond: { if: "$invitationAccepted", then: 1, else: 0 },
              },
            },
          },
        },
      ]);

      return (
        stats[0] || {
          totalMembers: 0,
          presidents: 0,
          rapporteurs: 0,
          evaluateurs: 0,
          activeMembers: 0,
          invitationsSent: 0,
          invitationsAccepted: 0,
        }
      );
    } catch (error) {
      logger.error("Error getting jury stats:", error);
      throw error;
    }
  }

  /**
   * Deactivate all jury members for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} The update result
   */
  async deactivateByProgram(programId) {
    try {
      return await Jury.updateMany(
        { programId },
        { isActive: false },
        { new: true }
      );
    } catch (error) {
      logger.error("Error deactivating jury members:", error);
      throw error;
    }
  }

  /**
   * Get active jury members for a program
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of active jury members
   */
  async getActiveJuryMembers(programId) {
    try {
      return await Jury.find({ programId, isActive: true })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error getting active jury members:", error);
      throw error;
    }
  }

  /**
   * Get jury members by role
   * @param {String} programId - The program ID
   * @param {String} role - The role to filter by
   * @returns {Promise<Array>} Array of jury members with specified role
   */
  async getJuryMembersByRole(programId, role) {
    try {
      return await Jury.find({
        programId,
        roles: { $in: [role] },
        isActive: true,
      })
        .populate("userId", "name email mobile_no status")
        .populate("programId", "name code startDate endDate status")
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      logger.error("Error getting jury members by role:", error);
      throw error;
    }
  }
}

module.exports = new JuryRepository();
