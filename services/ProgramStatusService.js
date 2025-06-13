const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");
const Program = require("../models/Program");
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

      // Find all programs that should be closed
      const programsToClose = await this.findProgramsToClose();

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
            message: `Program ${program.name} opened automatically`,
          });
          logger.info(
            `Programme ${program.name} (${program._id}) ouvert automatiquement`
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

      // Close the eligible programs
      for (const program of programsToClose) {
        try {
          await this.closeProgram(program._id);
          results.push({
            programId: program._id,
            programName: program.name,
            action: "CLOSED",
            success: true,
            message: `Program ${program.name} closed automatically`,
          });
          logger.info(
            `Programme ${program.name} (${program._id}) fermé automatiquement`
          );
        } catch (error) {
          results.push({
            programId: program._id,
            programName: program.name,
            action: "CLOSE_FAILED",
            success: false,
            error: error.message,
          });
          logger.error(
            `Error during the closing of the program ${program.name}: ${error.message}`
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

    // Find all closed programs whose startDate is equal or before now
    const programs = await Program.find({
      status: ProgramStatus.CLOSED,
      startDate: { $lte: now },
      archived: { $ne: true }, // Exclude archived programs
    });

    logger.info(`${programs.length} programs found for opening`);
    return programs;
  }

  /**
   * Find all programs that should be closed
   * @returns {Promise<Array>} List of programs to close
   */
  async findProgramsToClose() {
    const now = new Date();

    // Find all open programs whose endDate is exceeded
    const programs = await Program.find({
      status: ProgramStatus.OPEN,
      endDate: { $lt: now },
      archived: { $ne: true }, // Exclude archived programs
    });

    logger.info(`${programs.length} programs found for closing`);
    return programs;
  }

  /**
   * Open a specific program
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

    return result;
  }

  /**
   * Close a specific program
   * @param {string} programId - ID of the program
   * @returns {Promise<Object>} Result of the operation
   */
  async closeProgram(programId) {
    const result = await Program.findByIdAndUpdate(
      programId,
      {
        status: ProgramStatus.CLOSED,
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
      program.status === ProgramStatus.CLOSED &&
      program.startDate &&
      program.startDate <= now
    ) {
      recommendedStatus = ProgramStatus.OPEN;
      reason = `Program should be opened because startDate (${program.startDate}) is reached`;
    }

    // Check if the program should be closed
    if (
      program.status === ProgramStatus.OPEN &&
      program.endDate &&
      program.endDate < now
    ) {
      recommendedStatus = ProgramStatus.CLOSED;
      reason = `Program should be closed because endDate (${program.endDate}) is exceeded`;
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
