const activitySectorService = require("../services/ActivitySectorService");
const CustomError = require("../exceptions/CustomError");
const logger = require("../logger");
const ActivitySectorFetchFailedError = require("../exceptions/activitySector/ActivitySectorFetchFailedError");
const ActivitySectorNotFoundError = require("../exceptions/activitySector/ActivitySectorNotFoundError");
const ActivitySectorsByProgramFetchFailedError = require("../exceptions/activitySector/ActivitySectorsByProgramFetchFailedError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const InvalidProgramIdError = require("../exceptions/activitySector/InvalidProgramIdError");
const ActivitySectorDataCorruptedError = require("../exceptions/activitySector/ActivitySectorDataCorruptedError");
const ProgramProjectsNotFoundError = require("../exceptions/activitySector/ProgramProjectsNotFoundError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const mongoose = require("mongoose");

/**
 * Convert a Mongoose document to a plain JavaScript object
 * @param {Object} doc - Mongoose document
 * @returns {Object} Plain JavaScript object
 */
function mongooseToObject(doc) {
  if (!doc) return null;

  // If it's already a plain object (or has been converted)
  if (!doc.toObject && !doc._doc) return doc;

  // Use toObject if available, otherwise use _doc
  return doc.toObject ? doc.toObject() : { ...doc._doc };
}

/**
 * Apply language labels to activity sector data
 * @param {Object|Array} data - Activity sector data
 * @param {String} isoCode - Language code (fr, en)
 * @returns {Object|Array} Data with labels in requested language
 */
function applyLanguageLabels(data, isoCode) {
  // Default language if not specified
  const lang = isoCode || "fr";

  // If it's an array, apply to each element
  if (Array.isArray(data)) {
    return data.map((item) => applyLanguageLabels(item, lang));
  }

  // Convert Mongoose document to JavaScript object
  const sector = mongooseToObject(data);
  if (!sector) return null;

  // Create a copy to avoid modifying the original
  let result = { ...sector };

  // Format with ACTIVITY_SECTOR
  if (sector.ACTIVITY_SECTOR) {
    result.ACTIVITY_SECTOR = { ...sector.ACTIVITY_SECTOR };

    // Extract title in requested language
    if (result.ACTIVITY_SECTOR.Title && result.ACTIVITY_SECTOR.Title[lang]) {
      result.ACTIVITY_SECTOR.Title = result.ACTIVITY_SECTOR.Title[lang];
    }

    // Transform ACTIVITY array
    if (
      result.ACTIVITY_SECTOR.ACTIVITY &&
      Array.isArray(result.ACTIVITY_SECTOR.ACTIVITY)
    ) {
      result.ACTIVITY_SECTOR.ACTIVITY = result.ACTIVITY_SECTOR.ACTIVITY.map(
        (act) => ({
          NAF: act.NAF,
          activity:
            act.activity && act.activity[lang]
              ? act.activity[lang]
              : act.activity,
        })
      );
    }
  }
  // Old format (Title and ACTIVITY at root level)
  else if (sector.Title) {
    // Extract title in requested language
    if (sector.Title[lang]) {
      result.Title = sector.Title[lang];
    }

    // Transform ACTIVITY array
    if (sector.ACTIVITY && Array.isArray(sector.ACTIVITY)) {
      result.ACTIVITY = sector.ACTIVITY.map((act) => ({
        NAF: act.NAF,
        activity:
          act.activity && act.activity[lang]
            ? act.activity[lang]
            : act.activity,
      }));
    }
  }

  return result;
}

/**
 * Controller for activity sector operations
 */
class ActivitySectorController {
  /**
   * Get all activity sectors
   * @route GET /activity-sectors/all
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Activity sectors list
   */
  async getAllActivitySectors(req, res) {
    try {
      let sectors = await activitySectorService.getAllActivitySectors();
      const isoCode = req.lang || "en";

      // Apply labels in requested language
      const localizedSectors = applyLanguageLabels(sectors, isoCode);

      // Sort alphabetically by title
      localizedSectors.sort((a, b) => {
        // Get the title from either format (new format with ACTIVITY_SECTOR or old format)
        const titleA = a.ACTIVITY_SECTOR?.Title || a.Title || "";
        const titleB = b.ACTIVITY_SECTOR?.Title || b.Title || "";

        return titleA.localeCompare(titleB, isoCode, { sensitivity: 'base' });
      });

      return res.status(200).json({
        success: true,
        message: "Activity sectors retrieved successfully",
        data: localizedSectors,
      });
    } catch (error) {
      logger.error("Error in getAllActivitySectors controller:", error.message);

      const isoCode = req.lang || "en";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Get activity sector by ID
   * @route GET /activity-sectors/:id
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Activity sector
   */
  async getActivitySectorById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETER",
          message: "Activity sector ID is required",
        });
      }

      const sector = await activitySectorService.getActivitySectorById(id);
      const isoCode = req.lang || "en";

      // Apply labels in requested language
      const localizedSector = applyLanguageLabels(sector, isoCode);

      return res.status(200).json({
        success: true,
        message: "Activity sector retrieved successfully",
        data: localizedSector,
      });
    } catch (error) {
      logger.error(
        `Error in getActivitySectorById controller: ${error.message}`
      );

      const isoCode = req.lang || "en";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Get activity sectors by program with participant count
   * @route GET /activity-sectors/program/:programId
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Activity sectors with count for the program
   */
  async getActivitySectorsByProgram(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETER",
          message: "Program ID is required",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(programId)) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PROGRAM_ID",
          message: "Invalid program ID format",
        });
      }

      const activitySectors =
        await activitySectorService.getActivitySectorsByProgram(programId);

      return res.status(200).json({
        success: true,
        message: "Activity sectors by program retrieved successfully",
        data: activitySectors,
      });
    } catch (error) {
      logger.error(
        `Error in getActivitySectorsByProgram controller: ${error.message}`
      );

      const isoCode = req.lang || "en";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }
}

module.exports = new ActivitySectorController();
