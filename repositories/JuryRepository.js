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
        .lean();
    } catch (error) {
      logger.error("Error finding jury member by ID:", error);
      throw error;
    }
  }

  /**
   * Find all jury members for a program (deprecated - use ProgramJuryRepository instead)
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of jury members
   */
  async findByProgramId(programId) {
    try {
      // This method is deprecated as programId is no longer in Jury model
      // Use ProgramJuryRepository.findByProgramId() instead
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository.findByProgramId() instead"
      );
    } catch (error) {
      logger.error("Error finding jury members by program:", error);
      throw error;
    }
  }

  /**
   * Find jury member by user ID
   * @param {String} userId - The user ID
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findByUserId(userId) {
    try {
      return await Jury.findOne({ userId })
        .populate("userId", "name email mobile_no status")
        .lean();
    } catch (error) {
      logger.error("Error finding jury member by user ID:", error);
      throw error;
    }
  }

  /**
   * Find jury member by user and program (deprecated - use ProgramJuryRepository instead)
   * @param {String} userId - The user ID
   * @param {String} programId - The program ID
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findByUserAndProgram(userId, programId) {
    try {
      // This method is deprecated as programId is no longer in Jury model
      // Use ProgramJuryRepository with jury lookup instead
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository instead"
      );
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
      }).populate("userId", "name email mobile_no status");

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
   * Find jury member by invitation token (deprecated - invitations moved to ProgramJury)
   * @param {String} token - The invitation token
   * @returns {Promise<Object|null>} The jury member or null
   */
  async findByInvitationToken(token) {
    try {
      // This method is deprecated as invitations are now handled at ProgramJury level
      throw new Error(
        "This method is deprecated. Invitations are now handled at ProgramJury level"
      );
    } catch (error) {
      logger.error("Error finding jury member by invitation token:", error);
      throw error;
    }
  }

  /**
   * Accept invitation (deprecated - invitations moved to ProgramJury)
   * @param {String} juryId - The jury ID
   * @returns {Promise<Object>} The updated jury member
   */
  async acceptInvitation(juryId) {
    try {
      // This method is deprecated as invitations are now handled at ProgramJury level
      throw new Error(
        "This method is deprecated. Invitations are now handled at ProgramJury level"
      );
    } catch (error) {
      logger.error("Error accepting invitation:", error);
      throw error;
    }
  }

  /**
   * Get jury statistics for a program (deprecated - use ProgramJuryRepository)
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} Jury statistics
   */
  async getJuryStats(programId) {
    try {
      // This method is deprecated as roles and program relations are in ProgramJury model
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository.getStats() instead"
      );
    } catch (error) {
      logger.error("Error getting jury stats:", error);
      throw error;
    }
  }

  /**
   * Deactivate all jury members for a program (deprecated - use ProgramJuryRepository)
   * @param {String} programId - The program ID
   * @returns {Promise<Object>} The update result
   */
  async deactivateByProgram(programId) {
    try {
      // This method is deprecated as programId is no longer in Jury model
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository.deactivateByProgram() instead"
      );
    } catch (error) {
      logger.error("Error deactivating jury members:", error);
      throw error;
    }
  }

  /**
   * Get active jury members for a program (deprecated - use ProgramJuryRepository)
   * @param {String} programId - The program ID
   * @returns {Promise<Array>} Array of active jury members
   */
  async getActiveJuryMembers(programId) {
    try {
      // This method is deprecated as programId is no longer in Jury model
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository.getActiveForProgram() instead"
      );
    } catch (error) {
      logger.error("Error getting active jury members:", error);
      throw error;
    }
  }

  /**
   * Get jury members by role (deprecated - use ProgramJuryRepository)
   * @param {String} programId - The program ID
   * @param {String} role - The role to filter by
   * @returns {Promise<Array>} Array of jury members with specified role
   */
  async getJuryMembersByRole(programId, role) {
    try {
      // This method is deprecated as roles and programId are no longer in Jury model
      throw new Error(
        "This method is deprecated. Use ProgramJuryRepository.getByProgramAndRole() instead"
      );
    } catch (error) {
      logger.error("Error getting jury members by role:", error);
      throw error;
    }
  }
}

module.exports = new JuryRepository();
