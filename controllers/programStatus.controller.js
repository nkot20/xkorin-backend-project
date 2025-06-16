const programStatusService = require("../services/ProgramStatusService");
const programStatusJob = require("../jobs/programStatusJob");
const logger = require("../logger");

/**
 * Controller for managing program statuses automatically
 */
class ProgramStatusController {
  /**
   * Execute manually the update of the status of all programs
   * @route GET /api/program-status/update
   */
  async updateAllProgramStatuses(req, res) {
    try {
      logger.info(
        "Manual execution of the update of the status of all programs"
      );

      const results = await programStatusService.updateAllProgramStatuses();

      const successCount = results.filter((r) => r.success).length;
      const failedCount = results.filter((r) => !r.success).length;
      const openedCount = results.filter(
        (r) => r.action === "OPENED" && r.success
      ).length;
      const closedCount = results.filter(
        (r) => r.action === "CLOSED" && r.success
      ).length;

      res.status(200).json({
        success: true,
        message: "Update of the statuses completed",
        summary: {
          totalPrograms: results.length,
          successfulUpdates: successCount,
          failedUpdates: failedCount,
          programsOpened: openedCount,
          programsClosed: closedCount,
        },
        details: results,
      });
    } catch (error) {
      logger.error(
        `Error during the manual update of the statuses: ${error.message}`
      );
      res.status(500).json({
        success: false,
        message: "Error during the manual update of the statuses",
        error: error.message,
      });
    }
  }

  /**
   * Check the status of a specific program
   * @route GET /api/program-status/check/:programId
   */
  async checkProgramStatus(req, res) {
    try {
      const { programId } = req.params;

      const statusCheck = await programStatusService.checkProgramStatus(
        programId
      );

      res.status(200).json({
        success: true,
        data: statusCheck,
      });
    } catch (error) {
      logger.error(
        `Error during the check of the program ${req.params.programId}: ${error.message}`
      );
      res.status(404).json({
        success: false,
        message: "Error during the check of the status",
        error: error.message,
      });
    }
  }

  /**
   * Open a specific program manually
   * @route POST /api/program-status/open/:programId
   */
  async openProgram(req, res) {
    try {
      const { programId } = req.params;

      const result = await programStatusService.openProgram(programId);

      logger.info(`Program ${result.name} opened manually`);

      res.status(200).json({
        success: true,
        message: `Program ${result.name} opened successfully`,
        data: {
          programId: result._id,
          programName: result.name,
          newStatus: result.status,
          updatedAt: result.updatedAt,
        },
      });
    } catch (error) {
      logger.error(
        `Error during the opening of the program ${req.params.programId}: ${error.message}`
      );
      res.status(400).json({
        success: false,
        message: "Error during the opening of the program",
        error: error.message,
      });
    }
  }

  /**
   * Close a specific program manually
   * @route POST /api/program-status/close/:programId
   */
  async closeProgram(req, res) {
    try {
      const { programId } = req.params;

      const result = await programStatusService.closeProgram(programId);

      logger.info(`Program ${result.name} closed manually`);

      res.status(200).json({
        success: true,
        message: `Program ${result.name} closed successfully`,
        data: {
          programId: result._id,
          programName: result.name,
          newStatus: result.status,
          updatedAt: result.updatedAt,
        },
      });
    } catch (error) {
      logger.error(
        `Error during the closing of the program ${req.params.programId}: ${error.message}`
      );
      res.status(400).json({
        success: false,
        message: "Error during the closing of the program",
        error: error.message,
      });
    }
  }

  /**
   * Get the status of the automatic job
   * @route GET /api/program-status/job-status
   */
  getJobStatus(req, res) {
    try {
      const status = programStatusJob.getStatus();

      res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error(
        `Error during the recovery of the status of the job: ${error.message}`
      );
      res.status(500).json({
        success: false,
        message: "Error during the recovery of the status of the job",
        error: error.message,
      });
    }
  }

  /**
   * Start the automatic job (development mode)
   * @route POST /api/program-status/job/start
   */
  startJob(req, res) {
    try {
      programStatusJob.start();

      res.status(200).json({
        success: true,
        message: "Automatic job of updating the statuses started",
      });
    } catch (error) {
      logger.error(`Error during the start of the job: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Error during the start of the job",
        error: error.message,
      });
    }
  }

  /**
   * Stop the automatic job
   * @route POST /api/program-status/job/stop
   */
  stopJob(req, res) {
    try {
      programStatusJob.stop();

      res.status(200).json({
        success: true,
        message: "Automatic job of updating the statuses stopped",
      });
    } catch (error) {
      logger.error(`Error during the stop of the job: ${error.message}`);
      res.status(500).json({
        success: false,
        message: "Error during the stop of the job",
        error: error.message,
      });
    }
  }

  /**
   * Execute immediatelyhthjob (ffftst)
   * @route POST /api/program-status/job/run-now
   */
  async runJobNow(req, res) {
    try {
      await programStatusJob.runNow();

      res.status(200).json({
        success: true,
        message: "Automatic job of updating the statuses executed immediately",
      });
    } catch (error) {
      logger.error(
        `Error during the immediate execution of the job: ${error.message}`
      );
      res.status(500).json({
        success: false,
        message: "Error during the immediate execution of the job",
        error: error.message,
      });
    }
  }
}

module.exports = new ProgramStatusController();
