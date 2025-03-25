const stepRepository = require("../repositories/StepRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const StepNotFoundError = require("../exceptions/step/StepNotFoundError");

/**
 * Service class for Step
 * Contains business logic for step operations
 */
class StepService {
  /**
   * Create a new step
   * @param {Object} stepData - Step data
   * @returns {Promise<Object>} Created step
   */
  async createStep(stepData) {
    try {
      // Validate phaseId is a valid MongoDB ID
      if (!stepData.phaseId || !stepData.phaseId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid phaseId: ${stepData.phaseId}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phaseId format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      logger.info(`Creating new step for phase: ${stepData.phaseId}`);

      const step = await stepRepository.create(stepData);
      logger.info(`Step created successfully with ID: ${step._id}`);
      return step;
    } catch (error) {
      logger.error(`Error creating step: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get step by ID
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Step data
   */
  async getStepById(id) {
    try {
      logger.info(`Getting step by ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid step ID: ${id}`);
        throw new CustomError("INVALID_STEP_ID", 400, {
          en: "Invalid step ID format",
          fr: "Format d'identifiant d'étape invalide",
        });
      }

      const step = await stepRepository.findById(id);
      if (!step) {
        logger.warn(`Step not found with ID: ${id}`);
        throw new StepNotFoundError();
      }
      return step;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting step by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get steps by phase ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} List of steps
   */
  async getStepsByPhaseId(phaseId) {
    try {
      logger.info(`Getting steps for phase: ${phaseId}`);

      if (!phaseId || !phaseId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid phase ID: ${phaseId}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phase ID format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      return await stepRepository.findByPhaseId(phaseId);
    } catch (error) {
      logger.error(`Error getting steps by phase ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all steps
   * @returns {Promise<Array>} List of steps
   */
  async getAllSteps() {
    try {
      logger.info("Getting all steps");
      return await stepRepository.findAll();
    } catch (error) {
      logger.error(`Error getting all steps: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a step
   * @param {string} id - Step ID
   * @param {Object} updateData - Updated step data
   * @returns {Promise<Object>} Updated step
   */
  async updateStep(id, updateData) {
    try {
      logger.info(`Updating step with ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid step ID: ${id}`);
        throw new CustomError("INVALID_STEP_ID", 400, {
          en: "Invalid step ID format",
          fr: "Format d'identifiant d'étape invalide",
        });
      }

      // If phaseId is provided, validate it
      if (
        updateData.phaseId &&
        !updateData.phaseId.match(/^[0-9a-fA-F]{24}$/)
      ) {
        logger.error(`Invalid phaseId: ${updateData.phaseId}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phase ID format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      // Verify step exists
      const existing = await stepRepository.findById(id);
      if (!existing) {
        logger.warn(`Step not found for update with ID: ${id}`);
        throw new StepNotFoundError();
      }

      const updated = await stepRepository.update(id, updateData);
      logger.info(`Step updated successfully: ${updated._id}`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating step: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a step
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteStep(id) {
    try {
      logger.info(`Deleting step with ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid step ID: ${id}`);
        throw new CustomError("INVALID_STEP_ID", 400, {
          en: "Invalid step ID format",
          fr: "Format d'identifiant d'étape invalide",
        });
      }

      // Verify step exists
      const existing = await stepRepository.findById(id);
      if (!existing) {
        logger.warn(`Step not found for deletion with ID: ${id}`);
        throw new StepNotFoundError();
      }

      await stepRepository.delete(id);
      logger.info(`Step deleted successfully: ${id}`);
      return {
        success: true,
        message: "Step deleted successfully",
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error deleting step: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new StepService();
