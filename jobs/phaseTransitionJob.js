const cron = require("node-cron");
const logger = require("../logger");
const phaseTransitionService = require("../services/PhaseTransitionService");

/**
 * Cron job to automatically process phase transitions
 *
 * NOTE: This job now serves as a FALLBACK mechanism.
 * Primary updates are handled by the autoUpdateProgramStatuses middleware
 * which updates programs in real-time when they are accessed.
 *
 * This job runs once daily at 02:00 AM to catch any programs that weren't
 * accessed through the API (edge cases, archived programs, etc.)
 */
class PhaseTransitionJob {
  constructor() {
    this.isRunning = false;
  }

  /**
   * Start the cron job (FALLBACK mode)
   * Runs daily at 2:00 AM as a safety net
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
    logger.info(
      "Phase transition cron job started (FALLBACK mode) - runs daily at 2:00 AM"
    );
    logger.info(
      "Primary updates are handled by autoUpdateProgramStatuses middleware"
    );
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
   * Execute phase transitions manually (FALLBACK mode)
   * Uses the new bulk fix method for better performance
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
      logger.info("Starting automated phase transition job (FALLBACK mode)");
      logger.info(
        "This job catches programs that weren't updated by middleware"
      );

      // Use the new bulk fix method instead of individual processing
      const result =
        await phaseTransitionService.fixAllProgramsInconsistencies();

      const duration = new Date() - startTime;

      if (result.success) {
        const {
          totalProgramsScanned,
          successfullyProcessed,
          failed,
          programsWithInconsistencies,
          totalFixesApplied,
        } = result.data.summary;

        logger.info(`Phase transition job completed in ${duration}ms`, {
          totalProgramsScanned,
          successfullyProcessed,
          failed,
          programsWithInconsistencies,
          totalFixesApplied,
          duration: `${duration}ms`,
        });

        // Send notification in case of multiple failures
        if (failed > 3) {
          logger.error(
            `Multiple phase transition failures detected: ${failed} out of ${totalProgramsScanned} programs failed`
          );
          // Here we could add email notification to administrators
        }

        // Log if no fixes were needed (programs are up to date via middleware)
        if (totalFixesApplied === 0) {
          logger.info(
            "All programs already up to date (middleware is working correctly)"
          );
        }
      } else {
        logger.error(`Phase transition job failed: ${result.message}`);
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
