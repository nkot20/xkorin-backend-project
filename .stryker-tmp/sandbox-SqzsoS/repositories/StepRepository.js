// @ts-nocheck
const Step = require("../models/Step");

/**
 * Repository class for Step model
 * Handles database operations for steps
 */
class StepRepository {
  /**
   * Create a new step
   * @param {Object} payload - Step data
   * @returns {Promise<Object>} Created step
   */
  async create(payload) {
    return await Step.create(payload);
  }

  /**
   * Find step by ID
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Step data
   */
  async findById(id) {
    return await Step.findById(id).exec();
  }

  /**
   * Find steps by phase ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} List of steps
   */
  async findByPhaseId(phaseId) {
    return await Step.find({ phaseId }).exec();
  }

  /**
   * Find all steps
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of steps
   */
  async findAll(query = {}) {
    return await Step.find(query).exec();
  }

  /**
   * Update step by ID
   * @param {string} id - Step ID
   * @param {Object} data - Updated step data
   * @returns {Promise<Object>} Updated step
   */
  async update(id, data) {
    return await Step.findByIdAndUpdate(id, data, {
      new: true,
    }).exec();
  }

  /**
   * Delete step by ID
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Deleted step
   */
  async delete(id) {
    return await Step.findByIdAndDelete(id).exec();
  }
}

module.exports = new StepRepository();
