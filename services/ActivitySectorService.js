const activitySectorRepository = require("../repositories/ActivitySectorRepository");
const ProgramProject = require("../models/ProgramProject");
const Project = require("../models/Project");
const ActivitySector = require("../models/ActivitySector");
const logger = require("../logger");
const ActivitySectorFetchFailedError = require("../exceptions/activitySector/ActivitySectorFetchFailedError");
const ActivitySectorNotFoundError = require("../exceptions/activitySector/ActivitySectorNotFoundError");
const ActivitySectorsByProgramFetchFailedError = require("../exceptions/activitySector/ActivitySectorsByProgramFetchFailedError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const InvalidProgramIdError = require("../exceptions/activitySector/InvalidProgramIdError");
const ActivitySectorDataCorruptedError = require("../exceptions/activitySector/ActivitySectorDataCorruptedError");
const ProgramProjectsNotFoundError = require("../exceptions/activitySector/ProgramProjectsNotFoundError");
const mongoose = require("mongoose");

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

  /**
   * Get activity sectors by program with count of participants
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of activity sectors with participant count
   * @throws {InvalidProgramIdError} If program ID format is invalid
   * @throws {ProgramProjectsNotFoundError} If no program projects are found
   * @throws {ActivitySectorDataCorruptedError} If activity sector data is corrupted
   * @throws {ActivitySectorsByProgramFetchFailedError} If an error occurs during fetching
   */
  async getActivitySectorsByProgram(programId) {
    try {
      // Validate MongoDB ObjectId format
      if (!mongoose.Types.ObjectId.isValid(programId)) {
        throw new InvalidProgramIdError();
      }

      // First verify if program exists by checking if there are any ProgramProjects
      const programProjectsCount = await ProgramProject.countDocuments({ 
        programId: new mongoose.Types.ObjectId(programId) 
      });
      
      if (programProjectsCount === 0) {
        throw new ProgramProjectsNotFoundError();
      }

      // Aggregate to get activity sectors with count - with improved error handling
      const pipeline = [
        // Match ProgramProjects for the given programId
        {
          $match: {
            programId: new mongoose.Types.ObjectId(programId),
          },
        },
        // Join with Project collection
        {
          $lookup: {
            from: "projects",
            localField: "projectId",
            foreignField: "_id",
            as: "project",
          },
        },
        // Unwind the project array
        {
          $unwind: {
            path: "$project",
            preserveNullAndEmptyArrays: false,
          },
        },
        // Join with ActivitySector collection
        {
          $lookup: {
            from: "activitysectors",
            localField: "project.activitySector",
            foreignField: "_id",
            as: "activitySector",
          },
        },
        // Unwind the activitySector array
        {
          $unwind: {
            path: "$activitySector",
            preserveNullAndEmptyArrays: false,
          },
        },
        // Filter out documents with corrupted activity sector data
        {
          $match: {
            "activitySector.ACTIVITY_SECTOR": { $exists: true },
            "activitySector.ACTIVITY_SECTOR.Title": { $exists: true },
          },
        },
        // Group by activity sector and count occurrences
        {
          $group: {
            _id: "$activitySector._id",
            // Use conditional expressions to handle missing language fields
            titleFr: { 
              $first: {
                $ifNull: ["$activitySector.ACTIVITY_SECTOR.Title.fr", "Titre français manquant"]
              }
            },
            titleEn: { 
              $first: {
                $ifNull: ["$activitySector.ACTIVITY_SECTOR.Title.en", "Missing English title"]
              }
            },
            count: { $sum: 1 },
          },
        },
        // Project the final structure
        {
          $project: {
            _id: 1,
            "ACTIVITY_SECTOR.Title.fr": "$titleFr",
            "ACTIVITY_SECTOR.Title.en": "$titleEn",
            number: "$count",
          },
        },
        // Sort by count descending
        {
          $sort: { number: -1 },
        },
      ];

      const result = await ProgramProject.aggregate(pipeline);
      
      // Validate that we have meaningful results
      if (result.length === 0) {
        logger.warn(`No activity sectors found for program ${programId}, but program projects exist`);
      }

      return result;
    } catch (error) {
      logger.error(
        `Error in ActivitySectorService.getActivitySectorsByProgram(${programId}):`,
        error
      );

      // Re-throw custom errors
      if (error instanceof InvalidProgramIdError || 
          error instanceof ProgramProjectsNotFoundError ||
          error instanceof ActivitySectorDataCorruptedError) {
        throw error;
      }

      // Handle MongoDB aggregation errors
      if (error.name === 'MongoError' || error.name === 'MongoServerError') {
        logger.error(`MongoDB error in getActivitySectorsByProgram: ${error.message}`);
        throw new ActivitySectorsByProgramFetchFailedError();
      }

      throw new ActivitySectorsByProgramFetchFailedError();
    }
  }
}

module.exports = new ActivitySectorService();
