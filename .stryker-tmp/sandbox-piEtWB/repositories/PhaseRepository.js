// @ts-nocheck
const Phase = require("../models/Phase");

/**
 * Repository class for Phase model
 * Handles database operations for phases
 */
class PhaseRepository {
  /**
   * Create a new phase
   * @param {Object} payload - Phase data
   * @returns {Promise<Object>} Created phase
   */
  async create(payload) {
    return await Phase.create(payload);
  }

  /**
   * Find phase by ID
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Phase data
   */
  async findById(id) {
    return await Phase.findById(id).exec();
  }

  /**
   * Find all phases
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of phases
   */
  async findAll(query = {}) {
    return await Phase.find(query).exec();
  }

  /**
   * Update phase by ID
   * @param {string} id - Phase ID
   * @param {Object} data - Updated phase data
   * @returns {Promise<Object>} Updated phase
   */
  async update(id, data) {
    return await Phase.findByIdAndUpdate(id, data, {
      new: true,
    }).exec();
  }

  /**
   * Delete phase by ID
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Deleted phase
   */
  async delete(id) {
    return await Phase.findByIdAndDelete(id).exec();
  }
}

module.exports = new PhaseRepository();
