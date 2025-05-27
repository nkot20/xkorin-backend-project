const needRangeRepository = require("../repositories/NeedRangeRepository");
const logger = require("../logger");
const NeedRangeNotFoundError = require("../exceptions/needrange/NeedRangeNotFoundError");
const NeedRangeCreationError = require("../exceptions/needrange/NeedRangeCreationError");
const NeedRangeUpdateError = require("../exceptions/needrange/NeedRangeUpdateError");
const mongoose = require("mongoose");

/**
 * Service class for NeedRange
 * Contains business logic for need range operations
 */
class NeedRangeService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Create a new need range
   * @param {Object} data - Need range data
   * @returns {Promise<Object>} Created need range
   */
  async createNeedRange(data) {
    try {
      logger.info("Creating new need range");
      return await needRangeRepository.create(data);
    } catch (error) {
      logger.error("Error creating need range:", error);
      throw new NeedRangeCreationError();
    }
  }

  /**
   * Get need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Need range data
   */
  async getNeedRangeById(id) {
    try {
      logger.info(`Getting need range by ID: ${id}`);

      if (!this.isValidObjectId(id)) {
        logger.warn(`Invalid need range ID format: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      const needRange = await needRangeRepository.findById(id);
      if (!needRange) {
        logger.warn(`Need range not found with ID: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      return needRange;
    } catch (error) {
      logger.error(`Error getting need range by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all need ranges
   * @param {Object} query - Query parameters
   * @returns {Promise<Array>} List of need ranges
   */
  async getAllNeedRanges(query = {}) {
    try {
      logger.info("Getting all need ranges");
      return await needRangeRepository.findAll(query);
    } catch (error) {
      logger.error("Error getting all need ranges:", error);
      throw error;
    }
  }

  /**
   * Update need range by ID
   * @param {string} id - Need range ID
   * @param {Object} data - Updated need range data
   * @returns {Promise<Object>} Updated need range
   */
  async updateNeedRange(id, data) {
    try {
      logger.info(`Updating need range with ID: ${id}`);

      if (!this.isValidObjectId(id)) {
        logger.warn(`Invalid need range ID format: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      const updatedNeedRange = await needRangeRepository.update(id, data);
      if (!updatedNeedRange) {
        logger.warn(`Need range not found with ID: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      return updatedNeedRange;
    } catch (error) {
      logger.error(`Error updating need range: ${error.message}`);
      throw new NeedRangeUpdateError();
    }
  }

  /**
   * Delete need range by ID
   * @param {string} id - Need range ID
   * @returns {Promise<Object>} Deleted need range
   */
  async deleteNeedRange(id) {
    try {
      logger.info(`Deleting need range with ID: ${id}`);

      if (!this.isValidObjectId(id)) {
        logger.warn(`Invalid need range ID format: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      const deletedNeedRange = await needRangeRepository.delete(id);
      if (!deletedNeedRange) {
        logger.warn(`Need range not found with ID: ${id}`);
        throw new NeedRangeNotFoundError();
      }

      return deletedNeedRange;
    } catch (error) {
      logger.error(`Error deleting need range: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new NeedRangeService();
