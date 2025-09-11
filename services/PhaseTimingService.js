const Phase = require("../models/Phase");
const Step = require("../models/Step");
const ProgramStep = require("../models/ProgramStep");
const logger = require("../logger");

/**
 * Service for managing phase timing calculations
 * Provides methods to calculate phase dates and durations dynamically
 */
class PhaseTimingService {
  /**
   * Get all phases with their calculated timing for a specific program
   * @param {String} programId - Program ID
   * @returns {Promise<Array>} Array of phases with timing information
   */
  async getPhasesWithTiming(programId) {
    try {
      logger.info(`Calculating phases timing for program: ${programId}`);

      const phases = await Phase.getAllPhasesWithTiming(programId);

      logger.info(`Found ${phases.length} phases with timing calculated`);
      return phases;
    } catch (error) {
      logger.error(`Error getting phases with timing: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get a specific phase with its calculated timing
   * @param {String} phaseId - Phase ID
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Phase with timing information
   */
  async getPhaseWithTiming(phaseId, programId) {
    try {
      const phase = await Phase.findById(phaseId);
      if (!phase) {
        throw new Error(`Phase not found: ${phaseId}`);
      }

      return await phase.getPhaseWithTiming(programId);
    } catch (error) {
      logger.error(`Error getting phase with timing: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get program steps grouped by phase with timing information
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Object with phases and their steps
   */
  async getProgramStepsGroupedByPhase(programId) {
    try {
      logger.info(`Getting program steps grouped by phase for: ${programId}`);

      // Get all program steps for this program
      const programSteps = await ProgramStep.find({ programId })
        .populate({
          path: "step",
          populate: {
            path: "phaseId",
            model: "Phase",
          },
        })
        .sort({ startDate: 1 });

      // Group steps by phase
      const phaseGroups = {};

      for (const programStep of programSteps) {
        if (programStep.step && programStep.step.phaseId) {
          const phase = programStep.step.phaseId;
          const phaseId = phase._id.toString();

          if (!phaseGroups[phaseId]) {
            phaseGroups[phaseId] = {
              phase: {
                _id: phase._id,
                name: phase.name,
                number: phase.number,
              },
              steps: [],
              timing: {
                startDate: null,
                endDate: null,
                durationInDays: 0,
              },
            };
          }

          phaseGroups[phaseId].steps.push({
            _id: programStep._id,
            step: programStep.step,
            statut: programStep.statut,
            startDate: programStep.startDate,
            endDate: programStep.endDate,
            durationInDays: programStep.durationInDays,
            calculatedDuration: programStep.calculateDuration(),
          });
        }
      }

      // Calculate timing for each phase
      for (const phaseId in phaseGroups) {
        const group = phaseGroups[phaseId];
        if (group.steps.length > 0) {
          // Sort steps by start date
          group.steps.sort(
            (a, b) => new Date(a.startDate) - new Date(b.startDate)
          );

          // Calculate phase timing
          const firstStep = group.steps[0];
          const lastStep = group.steps[group.steps.length - 1];

          group.timing.startDate = firstStep.startDate;
          group.timing.endDate = lastStep.endDate;
          group.timing.durationInDays = Math.ceil(
            (new Date(lastStep.endDate) - new Date(firstStep.startDate)) /
              (1000 * 60 * 60 * 24)
          );
          group.timing.stepsCount = group.steps.length;
        }
      }

      return {
        programId,
        phases: Object.values(phaseGroups).sort(
          (a, b) => a.phase.number - b.phase.number
        ),
        totalPhases: Object.keys(phaseGroups).length,
      };
    } catch (error) {
      logger.error(
        `Error getting program steps grouped by phase: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program timeline summary
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Program timeline summary
   */
  async getProgramTimelineSummary(programId) {
    try {
      const groupedData = await this.getProgramStepsGroupedByPhase(programId);

      if (groupedData.phases.length === 0) {
        return {
          programId,
          totalDuration: 0,
          startDate: null,
          endDate: null,
          phasesCount: 0,
          stepsCount: 0,
          phases: [],
        };
      }

      // Calculate overall program timing
      const allStartDates = groupedData.phases
        .filter((p) => p.timing.startDate)
        .map((p) => new Date(p.timing.startDate));

      const allEndDates = groupedData.phases
        .filter((p) => p.timing.endDate)
        .map((p) => new Date(p.timing.endDate));

      const programStartDate =
        allStartDates.length > 0 ? new Date(Math.min(...allStartDates)) : null;
      const programEndDate =
        allEndDates.length > 0 ? new Date(Math.max(...allEndDates)) : null;

      const totalDuration =
        programStartDate && programEndDate
          ? Math.ceil(
              (programEndDate - programStartDate) / (1000 * 60 * 60 * 24)
            )
          : 0;

      const totalSteps = groupedData.phases.reduce(
        (sum, phase) => sum + phase.steps.length,
        0
      );

      return {
        programId,
        totalDuration,
        startDate: programStartDate,
        endDate: programEndDate,
        phasesCount: groupedData.phases.length,
        stepsCount: totalSteps,
        phases: groupedData.phases.map((p) => ({
          phase: p.phase,
          timing: p.timing,
          stepsCount: p.steps.length,
        })),
      };
    } catch (error) {
      logger.error(`Error getting program timeline summary: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get the current active phase for a program (based on current date)
   * @param {String} programId - Program ID
   * @returns {Promise<Object|null>} Current active phase or null
   */
  async getCurrentActivePhase(programId) {
    try {
      const now = new Date();
      const groupedData = await this.getProgramStepsGroupedByPhase(programId);

      for (const phaseGroup of groupedData.phases) {
        const { startDate, endDate } = phaseGroup.timing;

        if (startDate && endDate) {
          const phaseStart = new Date(startDate);
          const phaseEnd = new Date(endDate);

          if (now >= phaseStart && now <= phaseEnd) {
            return {
              ...phaseGroup,
              isActive: true,
              daysRemaining: Math.ceil(
                (phaseEnd - now) / (1000 * 60 * 60 * 24)
              ),
            };
          }
        }
      }

      return null; // No active phase found
    } catch (error) {
      logger.error(`Error getting current active phase: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new PhaseTimingService();
