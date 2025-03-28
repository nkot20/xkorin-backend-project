const phaseRepository = require("../repositories/PhaseRepository");
const stepRepository = require("../repositories/StepRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const PhaseNotFoundError = require("../exceptions/phase/PhaseNotFoundError");

/**
 * Service class for Phase
 * Contains business logic for phase operations
 */
class PhaseService {
  /**
   * Create a new phase
   * @param {Object} phaseData - Phase data
   * @returns {Promise<Object>} Created phase
   */
  async createPhase(phaseData) {
    try {
      logger.info(`Creating new phase with name: ${phaseData.name}`);

      const phase = await phaseRepository.create(phaseData);
      logger.info(`Phase created successfully with ID: ${phase._id}`);
      return phase;
    } catch (error) {
      logger.error(`Error creating phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get phase by ID
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Phase data
   */
  async getPhaseById(id) {
    try {
      logger.info(`Getting phase by ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid phase ID: ${id}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phase ID format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      const phase = await phaseRepository.findById(id);
      if (!phase) {
        logger.warn(`Phase not found with ID: ${id}`);
        throw new PhaseNotFoundError();
      }
      return phase;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting phase by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all phases
   * @returns {Promise<Array>} List of phases
   */
  async getAllPhases() {
    try {
      logger.info("Getting all phases");
      return await phaseRepository.findAll();
    } catch (error) {
      logger.error(`Error getting all phases: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a phase
   * @param {string} id - Phase ID
   * @param {Object} updateData - Updated phase data
   * @returns {Promise<Object>} Updated phase
   */
  async updatePhase(id, updateData) {
    try {
      logger.info(`Updating phase with ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid phase ID: ${id}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phase ID format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      // Verify phase exists
      const existing = await phaseRepository.findById(id);
      if (!existing) {
        logger.warn(`Phase not found for update with ID: ${id}`);
        throw new PhaseNotFoundError();
      }

      const updated = await phaseRepository.update(id, updateData);
      logger.info(`Phase updated successfully: ${updated._id}`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Delete a phase
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Deletion result
   */
  async deletePhase(id) {
    try {
      logger.info(`Deleting phase with ID: ${id}`);

      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid phase ID: ${id}`);
        throw new CustomError("INVALID_PHASE_ID", 400, {
          en: "Invalid phase ID format",
          fr: "Format d'identifiant de phase invalide",
        });
      }

      // Verify phase exists
      const existing = await phaseRepository.findById(id);
      if (!existing) {
        logger.warn(`Phase not found for deletion with ID: ${id}`);
        throw new PhaseNotFoundError();
      }

      await phaseRepository.delete(id);
      logger.info(`Phase deleted successfully: ${id}`);
      return {
        success: true,
        message: "Phase deleted successfully",
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error deleting phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get all phases with their associated steps
   * @returns {Promise<Array>} List of phases with steps
   */
  async getPhasesWithSteps() {
    try {
      logger.info("Getting all phases with their steps");

      // Get all phases
      const phases = await phaseRepository.findAll();

      // For each phase, get its steps
      const phasesWithSteps = await Promise.all(
        phases.map(async (phase) => {
          const steps = await stepRepository.findByPhaseId(phase._id);
          return {
            ...phase.toObject(),
            steps: steps,
          };
        })
      );

      return phasesWithSteps;
    } catch (error) {
      logger.error(`Error getting phases with steps: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new PhaseService();
