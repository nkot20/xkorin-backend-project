const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const PhaseService = require("../services/PhaseService");
const logger = require("../logger");

/**
 * Controller for Phase operations
 */
class PhaseController {
  /**
   * Create a new phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createPhase(req, res) {
    try {
      const phaseData = req.body;
      const phase = await PhaseService.createPhase(phaseData);
      res.status(201).json(phase);
    } catch (error) {
      logger.error("Error in createPhase controller:", error.message);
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
   * Get phase by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPhaseById(req, res) {
    try {
      const { id } = req.params;
      const phase = await PhaseService.getPhaseById(id);
      res.status(200).json(phase);
    } catch (error) {
      logger.error("Error in getPhaseById controller:", error.message);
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
   * Get all phases
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllPhases(req, res) {
    try {
      const phases = await PhaseService.getAllPhases();
      res.status(200).json(phases);
    } catch (error) {
      logger.error("Error in getAllPhases controller:", error.message);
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
   * Update phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updatePhase(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const phase = await PhaseService.updatePhase(id, updateData);
      res.status(200).json(phase);
    } catch (error) {
      logger.error("Error in updatePhase controller:", error.message);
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
   * Delete phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deletePhase(req, res) {
    try {
      const { id } = req.params;
      await PhaseService.deletePhase(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error in deletePhase controller:", error.message);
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
   * Get all phases with their steps
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPhasesWithSteps(req, res) {
    try {
      const phasesWithSteps = await PhaseService.getPhasesWithSteps();
      res.status(200).json(phasesWithSteps);
    } catch (error) {
      logger.error("Error in getPhasesWithSteps controller:", error.message);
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

module.exports = new PhaseController();
