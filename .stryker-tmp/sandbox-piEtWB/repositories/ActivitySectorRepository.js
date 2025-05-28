// @ts-nocheck
const ActivitySector = require("../models/ActivitySector");
const logger = require("../logger");

/**
 * Repository for ActivitySector related operations
 */
class ActivitySectorRepository {
  /**
   * Find all activity sectors
   * @returns {Promise<Array>} List of activity sectors
   */
  async findAll() {
    try {
      return await ActivitySector.find().sort({
        "ACTIVITY_SECTOR.Title.fr": 1,
      });
    } catch (error) {
      logger.error("Error fetching activity sectors:", error);
      throw error;
    }
  }

  /**
   * Find activity sector by ID
   * @param {string} id - Activity sector ID
   * @returns {Promise<Object>} Activity sector
   */
  async findById(id) {
    try {
      return await ActivitySector.findById(id);
    } catch (error) {
      logger.error(`Error fetching activity sector with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Search activity sectors by query
   * @param {string} query - Search query
   * @returns {Promise<Array>} List of matching activity sectors
   */
  async search(query) {
    try {
      return await ActivitySector.find({
        $or: [
          { "ACTIVITY_SECTOR.Title.fr": { $regex: query, $options: "i" } },
          { "ACTIVITY_SECTOR.Title.en": { $regex: query, $options: "i" } },
          {
            "ACTIVITY_SECTOR.ACTIVITY.activity.fr": {
              $regex: query,
              $options: "i",
            },
          },
          {
            "ACTIVITY_SECTOR.ACTIVITY.activity.en": {
              $regex: query,
              $options: "i",
            },
          },
          { "ACTIVITY_SECTOR.ACTIVITY.NAF": { $regex: query, $options: "i" } },
        ],
      }).sort({ "ACTIVITY_SECTOR.Title.fr": 1 });
    } catch (error) {
      logger.error(
        `Error searching activity sectors with query ${query}:`,
        error
      );
      throw error;
    }
  }
}

module.exports = new ActivitySectorRepository();
