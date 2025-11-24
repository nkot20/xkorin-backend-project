const cron = require("node-cron");
const logger = require("../logger");
const programStatusService = require("../services/ProgramStatusService");

/**
 * Job cron to automatically update the status of programs
 *
 * NOTE: This job now serves as a FALLBACK mechanism.
 * Primary updates are handled by the autoUpdateProgramStatuses middleware
 * which updates programs in real-time when they are accessed.
 *
 * This job runs once daily at 01:00 AM to catch any programs that weren't
 * accessed through the API (edge cases, archived programs, etc.)
 *
 * Runs daily at 01:00 AM
 */
class ProgramStatusJob {
  constructor() {
    this.isRunning = false;
  }

  /**
   * Start the cron job
   */
  start() {
    // Runs daily at 1:00 AM
    // Format: "0 1 * * *" = minute(0) hour(1) day(*) month(*) day_of_week(*)
    this.job = cron.schedule(
      "0 1 * * *",
      async () => {
        await this.runStatusUpdate();
      },
      {
        scheduled: false, // Does not start automatically
        timezone: "Africa/Porto-Novo", // Benin timezone
      }
    );

    this.job.start();
    logger.info(
      "Job cron of updating the statuses of programs started - runs daily at 1:00 AM"
    );
  }

  /**
   * Stop the cron job
   */
  stop() {
    if (this.job) {
      this.job.stop();
      logger.info("Job cron of updating the statuses of programs stopped");
    }
  }

  /**
   * Execute the manual update of the statuses
   */
  async runStatusUpdate() {
    if (this.isRunning) {
      logger.warn(
        "The job of updating the statuses is already running, execution ignored"
      );
      return;
    }

    this.isRunning = true;
    const startTime = new Date();

    try {
      logger.info(
        "Start of the automatic job of updating the statuses of programs"
      );

      const results = await programStatusService.updateAllProgramStatuses();

      const successCount = results.filter((r) => r.success).length;
      const totalCount = results.length;
      const openedCount = results.filter(
        (r) => r.action === "OPENED" && r.success
      ).length;
      const finishedCount = results.filter(
        (r) => r.action === "FINISHED" && r.success
      ).length;

      const duration = new Date() - startTime;

      logger.info(`Job of updating the statuses completed in ${duration}ms`, {
        totalPrograms: totalCount,
        successfulUpdates: successCount,
        failedUpdates: totalCount - successCount,
        programsOpened: openedCount,
        programsFinished: finishedCount,
        duration: `${duration}ms`,
        note: "This is a FALLBACK check - most updates are handled by middleware",
      });

      // Log if no updates were needed (middleware is doing its job)
      if (totalCount === 0) {
        logger.info(
          "✅ All programs already up to date (middleware is working correctly)"
        );
      }

      // Send a notification in case of multiple failures
      if (totalCount - successCount > 2) {
        logger.error(
          `Multiple failures of updating the statuses detected: ${
            totalCount - successCount
          } on ${totalCount} programs have failed`
        );
        // Here we could add an email notification to the administrators
      }

      // Detailed log of successful changes
      results
        .filter((r) => r.success)
        .forEach((result) => {
          logger.info(
            `${result.action}: ${result.programName} (${result.programId})`
          );
        });
    } catch (error) {
      logger.error(
        `Critical error in the job of updating the statuses: ${error.message}`,
        {
          error: error.stack,
          duration: `${new Date() - startTime}ms`,
        }
      );
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Get the status of the job
   */
  getStatus() {
    return {
      isScheduled: this.job ? this.job.getStatus() === "scheduled" : false,
      isRunning: this.isRunning,
      nextExecution: this.job ? "Quotidiennement à 1:00 AM" : null,
      timezone: "Africa/Porto-Novo",
    };
  }

  /**
   * Execute an immediate check (for test or manual execution)
   */
  async runNow() {
    logger.info(
      "Manual execution of the job of updating the statuses triggered"
    );
    await this.runStatusUpdate();
  }
}

// Create a unique instance of the job
const programStatusJob = new ProgramStatusJob();

// Automatic start of the job in production
if (process.env.NODE_ENV === "production") {
  programStatusJob.start();
  logger.info(
    "Automatic job of updating the statuses started in production mode"
  );
} else {
  logger.info(
    "Automatic job of updating the statuses available but not started automatically (development mode)"
  );
}

module.exports = programStatusJob;
