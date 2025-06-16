const CriteriaAssessment = require("../models/CriteriaAssessment");
const Option = require("../models/Option");
const logger = require("../logger");

class CriteriaAssessmentRepository {
  /**
   * Find all criteria assessments for a program
   * @param {String} programId - Program ID
   * @returns {Promise<Array>} Array of criteria assessments
   */
  async findByProgramId(programId) {
    try {
      return await CriteriaAssessment.find({ programId })
        .populate("optionId")
        .sort({ createdAt: 1 });
    } catch (error) {
      logger.error("Error finding criteria by program:", error);
      throw error;
    }
  }

  /**
   * Find criteria assessment by ID
   * @param {String} criteriaId - Criteria assessment ID
   * @returns {Promise<Object>} Criteria assessment
   */
  async findById(criteriaId) {
    try {
      return await CriteriaAssessment.findById(criteriaId).populate("optionId");
    } catch (error) {
      logger.error("Error finding criteria by ID:", error);
      throw error;
    }
  }

  /**
   * Create a new criteria assessment
   * @param {Object} criteriaData - Criteria data
   * @returns {Promise<Object>} Created criteria assessment
   */
  async create(criteriaData) {
    try {
      const criteria = new CriteriaAssessment(criteriaData);
      const savedCriteria = await criteria.save();
      return await this.findById(savedCriteria._id);
    } catch (error) {
      logger.error("Error creating criteria:", error);
      throw error;
    }
  }

  /**
   * Update criteria assessment
   * @param {String} criteriaId - Criteria assessment ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated criteria assessment
   */
  async update(criteriaId, updateData) {
    try {
      await CriteriaAssessment.findByIdAndUpdate(criteriaId, updateData, {
        new: true,
        runValidators: true,
      });
      return await this.findById(criteriaId);
    } catch (error) {
      logger.error("Error updating criteria:", error);
      throw error;
    }
  }

  /**
   * Delete criteria assessment
   * @param {String} criteriaId - Criteria assessment ID
   * @returns {Promise<Object>} Deletion result
   */
  async delete(criteriaId) {
    try {
      return await CriteriaAssessment.findByIdAndDelete(criteriaId);
    } catch (error) {
      logger.error("Error deleting criteria:", error);
      throw error;
    }
  }

  /**
   * Check if criteria exists for program and option
   * @param {String} programId - Program ID
   * @param {String} optionId - Option ID
   * @returns {Promise<Boolean>} Whether criteria exists
   */
  async existsByProgramAndOption(programId, optionId) {
    try {
      const criteria = await CriteriaAssessment.findOne({
        programId,
        optionId,
      });
      return !!criteria;
    } catch (error) {
      logger.error("Error checking criteria existence:", error);
      throw error;
    }
  }

  /**
   * Get criteria count for a program
   * @param {String} programId - Program ID
   * @returns {Promise<Number>} Count of criteria
   */
  async countByProgram(programId) {
    try {
      return await CriteriaAssessment.countDocuments({ programId });
    } catch (error) {
      logger.error("Error counting criteria:", error);
      throw error;
    }
  }

  /**
   * Delete all criteria for a program
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteByProgram(programId) {
    try {
      return await CriteriaAssessment.deleteMany({ programId });
    } catch (error) {
      logger.error("Error deleting criteria by program:", error);
      throw error;
    }
  }
}

module.exports = CriteriaAssessmentRepository;
