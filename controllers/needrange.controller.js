const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const needRangeService = require("../services/NeedRangeService");
const logger = require("../logger");

/**
 * Controller for NeedRange operations
 */
class NeedRangeController {
  /**
   * Create a new need range
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createNeedRange(req, res) {
    try {
      const needRangeData = req.body;
      const needRange = await needRangeService.createNeedRange(needRangeData);
      res.status(201).json(needRange);
    } catch (error) {
      logger.error("Error in createNeedRange controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getNeedRangeById(req, res) {
    try {
      const { id } = req.params;
      const needRange = await needRangeService.getNeedRangeById(id);
      res.status(200).json(needRange);
    } catch (error) {
      logger.error("Error in getNeedRangeById controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get all need ranges
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllNeedRanges(req, res) {
    try {
      const needRanges = await needRangeService.getAllNeedRanges(req.query);
      res.status(200).json(needRanges);
    } catch (error) {
      logger.error("Error in getAllNeedRanges controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Update need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateNeedRange(req, res) {
    try {
      const { id } = req.params;
      const needRangeData = req.body;
      const updatedNeedRange = await needRangeService.updateNeedRange(
        id,
        needRangeData
      );
      res.status(200).json(updatedNeedRange);
    } catch (error) {
      logger.error("Error in updateNeedRange controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Delete need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteNeedRange(req, res) {
    try {
      const { id } = req.params;
      const deletedNeedRange = await needRangeService.deleteNeedRange(id);
      res.status(200).json(deletedNeedRange);
    } catch (error) {
      logger.error("Error in deleteNeedRange controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }
}

module.exports = new NeedRangeController();
