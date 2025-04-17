const activitySectorRepository = require("../repositories/ActivitySectorRepository");
const logger = require("../logger");
const ActivitySectorFetchFailedError = require("../exceptions/activitySector/ActivitySectorFetchFailedError");
const ActivitySectorNotFoundError = require("../exceptions/activitySector/ActivitySectorNotFoundError");

/**
 * Service for activity sector related operations
 */
class ActivitySectorService {
  /**
   * Get all activity sectors
   * @returns {Promise<Array>} List of activity sectors
   * @throws {ActivitySectorFetchFailedError} If an error occurs during fetching
   */
  async getAllActivitySectors() {
    try {
      const sectors = await activitySectorRepository.findAll();
      return sectors;
    } catch (error) {
      logger.error(
        "Error in ActivitySectorService.getAllActivitySectors:",
        error
      );
      throw new ActivitySectorFetchFailedError();
    }
  }

  /**
   * Get activity sector by ID
   * @param {string} id - Activity sector ID
   * @returns {Promise<Object>} Activity sector
   * @throws {ActivitySectorNotFoundError} If activity sector is not found
   * @throws {ActivitySectorFetchFailedError} If an error occurs during fetching
   */
  async getActivitySectorById(id) {
    try {
      const sector = await activitySectorRepository.findById(id);
      if (!sector) {
        throw new ActivitySectorNotFoundError();
      }
      return sector;
    } catch (error) {
      logger.error(
        `Error in ActivitySectorService.getActivitySectorById(${id}):`,
        error
      );

      if (error instanceof ActivitySectorNotFoundError) {
        throw error;
      }

      throw new ActivitySectorFetchFailedError();
    }
  }
}

module.exports = new ActivitySectorService();
