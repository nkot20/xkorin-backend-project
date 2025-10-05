const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");
const Program = require("../models/Program");
const PhaseProgram = require("../models/PhaseProgram");
const Phase = require("../models/Phase");
const Step = require("../models/Step");
const { ProgramStatus } = require("../utils/enum");

/**
 * Service to automatically manage the status of programs
 * Allows to automatically pass programs from CLOSED to OPEN
 * when the current date reaches the startDate
 */
class ProgramStatusService {
  /**
   * Update the status of all eligible programs
   * @returns {Promise<Array>} Results of the updates
   */
  async updateAllProgramStatuses() {
    try {
      logger.info("Start of the automatic update of the statuses of programs");

      // Find all programs that should be opened
      const programsToOpen = await this.findProgramsToOpen();

      // Find all programs that should be finished
      const programsToFinish = await this.findProgramsToFinish();

      const results = [];

      // Open the eligible programs
      for (const program of programsToOpen) {
        try {
          await this.openProgram(program._id);
          results.push({
            programId: program._id,
            programName: program.name,
            action: "OPENED",
            success: true,
            message: `Program ${program.name} opened automatically with first phase and candidature step activated`,
          });
          logger.info(
            `Program ${program.name} (${program._id}) opened automatically with phases/steps activated`
          );
        } catch (error) {
          results.push({
            programId: program._id,
            programName: program.name,
            action: "OPEN_FAILED",
            success: false,
            error: error.message,
          });
          logger.error(
            `Error during the opening of the program ${program.name}: ${error.message}`
          );
        }
      }

      // Finish the eligible programs
      for (const program of programsToFinish) {
        try {
          await this.finishProgram(program._id);
          results.push({
            programId: program._id,
            programName: program.name,
            action: "FINISHED",
            success: true,
            message: `Program ${program.name} finished automatically`,
          });
          logger.info(
            `Program ${program.name} (${program._id}) finished automatically`
          );
        } catch (error) {
          results.push({
            programId: program._id,
            programName: program.name,
            action: "FINISH_FAILED",
            success: false,
            error: error.message,
          });
          logger.error(
            `Error during the finishing of the program ${program.name}: ${error.message}`
          );
        }
      }

      logger.info(
        `Update completed: ${
          results.filter((r) => r.success).length
        } successes, ${results.filter((r) => !r.success).length} failures`
      );

      return results;
    } catch (error) {
      logger.error(
        `Critical error during the update of the statuses: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Find all programs that should be opened
   * @returns {Promise<Array>} List of programs to open
   */
  async findProgramsToOpen() {
    const now = new Date();

    // Find all NOT_OPEN programs whose startDate is equal or before now
    const programs = await Program.find({
      status: ProgramStatus.NOT_OPEN,
      startDate: { $lte: now },
      archived: { $ne: true }, // Exclude archived programs
    });

    logger.info(`${programs.length} programs found for opening`);
    return programs;
  }

  /**
   * Find all programs that should be finished
   * @returns {Promise<Array>} List of programs to finish
   */
  async findProgramsToFinish() {
    const now = new Date();

    // Find all programs that should be finished (OPEN or IN_PROGRESS with endDate exceeded)
    const programs = await Program.find({
      status: { $in: [ProgramStatus.OPEN, ProgramStatus.IN_PROGRESS] },
      endDate: { $lt: now },
      archived: { $ne: true }, // Exclude archived programs
    });

    logger.info(`${programs.length} programs found for finishing`);
    return programs;
  }

  /**
   * Open a specific program and activate first phase/step
   * @param {string} programId - ID of the program
   * @returns {Promise<Object>} Result of the operation
   */
  async openProgram(programId) {
    const result = await Program.findByIdAndUpdate(
      programId,
      {
        status: ProgramStatus.OPEN,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!result) {
      throw new Error(`Program ${programId} not found`);
    }

    // Activate the first phase and candidature step
    await this.activateFirstPhaseAndStep(programId);

    return result;
  }

  /**
   * Activate the first phase "Identification of the Beneficiaries" and set "Candidature" step to "In Progress"
   * @param {string} programId - ID of the program
   */
  async activateFirstPhaseAndStep(programId) {
    try {
      // Find all phase programs for this program
      const phasePrograms = await PhaseProgram.find({ programId }).populate('phaseId');
      
      if (!phasePrograms || phasePrograms.length === 0) {
        logger.warn(`No phases found for program ${programId}`);
        return;
      }

      // Find the "Identification of the Beneficiaries" phase
      for (const phaseProgram of phasePrograms) {
        const phase = phaseProgram.phaseId;
        if (!phase) continue;

        if (
          typeof phase.name === "string" &&
          phase.name.trim().toLowerCase() === "identification of the beneficiaries".toLowerCase()
        ) {
          // Set phase to "Current Phase"
          phaseProgram.status = "Current Phase";

          // Find the "Candidature" step within this phase
          let candidatureStepUpdated = false;
          const stepIds = (phaseProgram.steps || []).map(s => s.stepId);
          
          if (stepIds.length > 0) {
            const steps = await Step.find({ _id: { $in: stepIds } });
            const candidatureStep = steps.find(s => 
              s.name && s.name.trim().toLowerCase() === "candidature"
            );

            if (candidatureStep) {
              // Update the step status to "In Progress"
              phaseProgram.steps = phaseProgram.steps.map(s => {
                if (s.stepId.toString() === candidatureStep._id.toString()) {
                  s.status = "In Progress";
                  candidatureStepUpdated = true;
                }
                return s;
              });
            }
          }

          await phaseProgram.save();
          
          logger.info(
            `Program ${programId}: Phase "${phase.name}" set to "Current Phase"${
              candidatureStepUpdated ? ' and step "Candidature" set to "In Progress"' : ''
            }`
          );
          
          // Only activate the first matching phase
          break;
        }
      }
    } catch (error) {
      logger.error(
        `Error activating first phase and step for program ${programId}: ${error.message}`
      );
    }
  }

  /**
   * Finish a specific program
   * @param {string} programId - ID of the program
   * @returns {Promise<Object>} Result of the operation
   */
  async finishProgram(programId) {
    const result = await Program.findByIdAndUpdate(
      programId,
      {
        status: ProgramStatus.FINISHED,
        updatedAt: new Date(),
      },
      { new: true }
    );

    if (!result) {
      throw new ProgramNotFoundError();
    }

    return result;
  }

  /**
   * Check if a specific program should be opened or closed
   */
  async checkProgramStatus(programId) {
    const program = await Program.findById(programId);

    if (!program) {
      throw new ProgramNotFoundError(); // TODO: handle this error
    }

    const now = new Date();
    let recommendedStatus = program.status;
    let reason = "No change necessary";

    // Check if the program should be opened
    if (
      program.status === ProgramStatus.NOT_OPEN &&
      program.startDate &&
      program.startDate <= now
    ) {
      recommendedStatus = ProgramStatus.OPEN;
      reason = `Program should be opened because startDate (${program.startDate}) is reached`;
    }

    // Check if the program should be finished
    if (
      (program.status === ProgramStatus.OPEN ||
        program.status === ProgramStatus.IN_PROGRESS) &&
      program.endDate &&
      program.endDate < now
    ) {
      recommendedStatus = ProgramStatus.FINISHED;
      reason = `Program should be finished because endDate (${program.endDate}) is exceeded`;
    }

    return {
      programId: program._id,
      programName: program.name,
      currentStatus: program.status,
      recommendedStatus,
      reason,
      startDate: program.startDate,
      endDate: program.endDate,
      needsUpdate: program.status !== recommendedStatus,
    };
  }
}

module.exports = new ProgramStatusService();
