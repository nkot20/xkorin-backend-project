const cron = require("node-cron");
const logger = require("../logger");
const phaseTransitionService = require("../services/PhaseTransitionService");

/**
 * Cron job to automatically process phase transitions
 * Runs daily at 02:00 AM
 */
class PhaseTransitionJob {
  constructor() {
    this.isRunning = false;
  }

  /**
   * Start the cron job
   */
  start() {
    // Runs daily at 2:00 AM
    // Format: "0 2 * * *" = minute(0) hour(2) day(*) month(*) weekday(*)
    this.job = cron.schedule(
      "0 2 * * *",
      async () => {
        await this.runPhaseTransitions();
      },
      {
        scheduled: false, // Don't start automatically
        timezone: "Africa/Porto-Novo", // Benin timezone
      }
    );

    this.job.start();
    logger.info("Phase transition cron job started - runs daily at 2:00 AM");
  }

  /**
   * Stop the cron job
   */
  stop() {
    if (this.job) {
      this.job.stop();
      logger.info("Phase transition cron job stopped");
    }
  }

  /**
   * Execute phase transitions manually
   */
  async runPhaseTransitions() {
    if (this.isRunning) {
      logger.warn(
        "Phase transition job is already running, skipping this execution"
      );
      return;
    }

    this.isRunning = true;
    const startTime = new Date();

    try {
      logger.info("Starting automated phase transition job");

      const results =
        await phaseTransitionService.processAllAutomaticTransitions();

      const successCount = results.filter((r) => r.success).length;
      const totalCount = results.length;

      const duration = new Date() - startTime;

      logger.info(`Phase transition job completed in ${duration}ms`, {
        totalPrograms: totalCount,
        successfulTransitions: successCount,
        failedTransitions: totalCount - successCount,
        duration: `${duration}ms`,
      });

      // Send notification in case of multiple failures
      if (totalCount - successCount > 3) {
        logger.error(
          `Multiple phase transition failures detected: ${
            totalCount - successCount
          } out of ${totalCount} programs failed`
        );
        // Here we could add email notification to administrators
      }
    } catch (error) {
      logger.error(`Critical error in phase transition job: ${error.message}`, {
        error: error.stack,
        duration: `${new Date() - startTime}ms`,
      });
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Get job status
   */
  getStatus() {
    return {
      isScheduled: this.job ? this.job.getStatus() === "scheduled" : false,
      isRunning: this.isRunning,
      nextExecution: this.job ? "Daily at 2:00 AM" : null,
      timezone: "Africa/Porto-Novo",
    };
  }

  /**
   * Execute immediate check (for testing or manual execution)
   */
  async runNow() {
    logger.info("Manual phase transition job execution triggered");
    await this.runPhaseTransitions();
  }
}

// Create unique job instance
const phaseTransitionJob = new PhaseTransitionJob();

// Auto-start job if in production
if (process.env.NODE_ENV === "production") {
  phaseTransitionJob.start();
  logger.info("Phase transition job auto-started in production mode");
} else {
  logger.info(
    "Phase transition job available but not auto-started (development mode)"
  );
}

module.exports = phaseTransitionJob;
