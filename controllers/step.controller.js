const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const StepService = require("../services/StepService");
const logger = require("../logger");

/**
 * Controller for Step operations
 */
class StepController {
  /**
   * Create a new step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createStep(req, res) {
    try {
      const stepData = req.body;
      const step = await StepService.createStep(stepData);
      res.status(201).json(step);
    } catch (error) {
      logger.error("Error in createStep controller:", error.message);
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
   * Get step by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStepById(req, res) {
    try {
      const { id } = req.params;
      const step = await StepService.getStepById(id);
      res.status(200).json(step);
    } catch (error) {
      logger.error("Error in getStepById controller:", error.message);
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
   * Get steps by phase ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStepsByPhaseId(req, res) {
    try {
      const { phaseId } = req.params;
      const steps = await StepService.getStepsByPhaseId(phaseId);
      res.status(200).json(steps);
    } catch (error) {
      logger.error("Error in getStepsByPhaseId controller:", error.message);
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
   * Get all steps
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllSteps(req, res) {
    try {
      const steps = await StepService.getAllSteps();
      res.status(200).json(steps);
    } catch (error) {
      logger.error("Error in getAllSteps controller:", error.message);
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
   * Update step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateStep(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const step = await StepService.updateStep(id, updateData);
      res.status(200).json(step);
    } catch (error) {
      logger.error("Error in updateStep controller:", error.message);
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
   * Delete step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteStep(req, res) {
    try {
      const { id } = req.params;
      await StepService.deleteStep(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error in deleteStep controller:", error.message);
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

module.exports = new StepController();
