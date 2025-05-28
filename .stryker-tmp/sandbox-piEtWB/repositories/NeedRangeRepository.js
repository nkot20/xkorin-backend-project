// @ts-nocheck
const NeedRange = require("../models/NeedRange");
const logger = require("../logger");

/**
 * Repository class for NeedRange model
 * Handles database operations for need ranges
 */
class NeedRangeRepository {
  /**
   * Create a new need range
   * @param {Object} payload - Need range data
   * @returns {Promise<Object>} Created need range
   */
  async create(payload) {
    try {
      return await NeedRange.create(payload);
    } catch (error) {
      logger.error("Error creating need range:", error);
      throw error;
    }
  }

  /**
   * Find need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Need range data
   */
  async findById(id) {
    try {
      return await NeedRange.findById(id).exec();
    } catch (error) {
      logger.error("Error finding need range by ID:", error);
      throw error;
    }
  }

  /**
   * Get all need ranges
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of need ranges
   */
  async findAll(query = {}) {
    try {
      return await NeedRange.find(query).exec();
    } catch (error) {
      logger.error("Error finding all need ranges:", error);
      throw error;
    }
  }

  /**
   * Update need range by ID
   * @param {string} id - Need range ID
   * @param {Object} data - Updated need range data
   * @returns {Promise<Object>} Updated need range
   */
  async update(id, data) {
    try {
      return await NeedRange.findByIdAndUpdate(id, data, {
        new: true,
      }).exec();
    } catch (error) {
      logger.error("Error updating need range:", error);
      throw error;
    }
  }

  /**
   * Delete need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Deleted need range
   */
  async delete(id) {
    try {
      return await NeedRange.findByIdAndDelete(id).exec();
    } catch (error) {
      logger.error("Error deleting need range:", error);
      throw error;
    }
  }
}

module.exports = new NeedRangeRepository();
