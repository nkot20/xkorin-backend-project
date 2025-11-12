const logger = require("../logger");
const phaseTransitionService = require("../services/PhaseTransitionService");
const programStatusService = require("../services/ProgramStatusService");

/**
 * In-memory cache for program status updates
 * Stores the last update timestamp for each program to avoid redundant checks
 */
class ProgramStatusCache {
  constructor() {
    this.cache = new Map();
    this.TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

    // Clean up expired entries every 10 minutes
    setInterval(() => this.cleanup(), 10 * 60 * 1000);
  }

  /**
   * Check if a program was recently updated
   * @param {String} programId - Program ID
   * @returns {Boolean} true if recently updated, false otherwise
   */
  isRecentlyUpdated(programId) {
    const lastUpdate = this.cache.get(programId);
    if (!lastUpdate) return false;

    const now = Date.now();
    return now - lastUpdate < this.TTL;
  }

  /**
   * Mark a program as updated
   * @param {String} programId - Program ID
   */
  markAsUpdated(programId) {
    this.cache.set(programId, Date.now());
  }

  /**
   * Mark multiple programs as updated
   * @param {Array<String>} programIds - Array of program IDs
   */
  markMultipleAsUpdated(programIds) {
    const now = Date.now();
    programIds.forEach((id) => this.cache.set(id, now));
  }

  /**
   * Clean up expired entries from cache
   */
  cleanup() {
    const now = Date.now();
    const expiredKeys = [];

    for (const [programId, timestamp] of this.cache.entries()) {
      if (now - timestamp > this.TTL) {
        expiredKeys.push(programId);
      }
    }

    expiredKeys.forEach((key) => this.cache.delete(key));

    if (expiredKeys.length > 0) {
      logger.debug(`Cleaned up ${expiredKeys.length} expired cache entries`);
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      totalEntries: this.cache.size,
      ttlMinutes: this.TTL / 60000,
    };
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear();
    logger.info("Program status cache cleared");
  }
}

// Singleton instance
const cache = new ProgramStatusCache();

/**
 * Middleware to automatically update program statuses
 *
 * This middleware performs comprehensive program status management:
 *
 * 1. **Program Status Transitions:**
 *    - Not open → Open (when startDate is reached, activates first phase/step)
 *    - Open/In progress → Finished (when endDate passes)
 *
 * 2. **Step Status Corrections:**
 *    - Past steps marked as "completed"
 *    - Current steps marked as "pending_action"
 *    - Future steps marked as "pending"
 *
 * The middleware runs in the background (non-blocking by default) and uses
 * an in-memory cache to avoid redundant checks within a 5-minute window.
 *
 * Usage:
 * - Single program routes: Automatically extracts programId from req.params
 * - List routes: Updates all active programs (with cache protection)
 *
 * @param {Object} options - Middleware options
 * @param {Boolean} options.updateAll - If true, updates all active programs
 * @param {Number} options.ttl - Custom TTL in milliseconds (default: 5 minutes)
 * @param {Boolean} options.blocking - If true, waits for update to complete (default: false)
 */
function autoUpdateProgramStatuses(options = {}) {
  const { updateAll = false, ttl = null, blocking = false } = options;

  // Override default TTL if provided
  if (ttl) {
    cache.TTL = ttl;
  }

  return async (req, res, next) => {
    try {
      // Extract program ID from params if available
      const programId = req.params.programId || req.params.id;

      if (programId && !updateAll) {
        // Single program update
        await handleSingleProgramUpdate(programId, blocking);
      } else if (updateAll) {
        // Bulk update for all active programs
        await handleBulkProgramUpdate(blocking);
      }

      // Always continue to next middleware/route
      next();
    } catch (error) {
      // Log error but don't block the request
      logger.error(
        `Error in autoUpdateProgramStatuses middleware: ${error.message}`
      );
      next(); // Continue even if update fails
    }
  };
}

/**
 * Handle single program status update
 *
 * This function performs a complete status update in 3 steps:
 * 1. Check if program status needs transition (Not open → Open, Open/In progress → Finished)
 * 2. Apply program status transition if needed
 * 3. Fix step status inconsistencies
 *
 * @param {String} programId - Program ID
 * @param {Boolean} blocking - Whether to wait for completion
 */
async function handleSingleProgramUpdate(programId, blocking) {
  // Check if recently updated
  if (cache.isRecentlyUpdated(programId)) {
    logger.debug(`Program ${programId} recently updated, skipping check`);
    return;
  }

  logger.debug(`Checking status for program ${programId}`);

  // Create update promise
  const updatePromise = (async () => {
    try {
      // STEP 1: Check if program status needs transition
      const statusCheck = await programStatusService.checkProgramStatus(
        programId
      );

      if (statusCheck.needsUpdate) {
        logger.info(
          `Program ${programId} needs status update: ${statusCheck.currentStatus} → ${statusCheck.recommendedStatus}`
        );

        // STEP 2: Apply program status transition
        if (statusCheck.recommendedStatus === "Open") {
          await programStatusService.openProgram(programId);
          logger.info(
            `✅ Program ${programId} automatically opened (startDate reached)`
          );
        } else if (statusCheck.recommendedStatus === "Finished") {
          await programStatusService.finishProgram(programId);
          logger.info(
            `✅ Program ${programId} automatically finished (endDate passed)`
          );
        }
      }

      // STEP 3: Fix step status inconsistencies
      const result = await phaseTransitionService.fixStepStatusInconsistencies(
        programId
      );

      if (result.success && result.data?.fixesApplied > 0) {
        logger.info(
          `Auto-updated program ${programId}: ${result.data.fixesApplied} step fixes applied`
        );
      }

      cache.markAsUpdated(programId);
      return result;
    } catch (err) {
      logger.error(
        `Failed to auto-update program ${programId}: ${err.message}`
      );
      // Mark as updated anyway to avoid repeated failures
      cache.markAsUpdated(programId);
      throw err;
    }
  })();

  // Wait for completion if blocking mode
  if (blocking) {
    await updatePromise;
  }
  // Otherwise, let it run in background
}

/**
 * Handle bulk program status updates
 *
 * This function performs a complete bulk update in 3 steps:
 * 1. Check and open programs that reached their startDate (Not open → Open)
 * 2. Check and finish programs that passed their endDate (Open/In progress → Finished)
 * 3. Fix step status inconsistencies for all active programs
 *
 * @param {Boolean} blocking - Whether to wait for completion
 */
async function handleBulkProgramUpdate(blocking) {
  // Use a global cache key for bulk updates
  const BULK_UPDATE_KEY = "__BULK_UPDATE__";

  if (cache.isRecentlyUpdated(BULK_UPDATE_KEY)) {
    logger.debug("Bulk update recently executed, skipping");
    return;
  }

  logger.debug("Checking status for all active programs");

  // Create update promise
  const updatePromise = (async () => {
    try {
      let totalTransitions = 0;

      // STEP 1 & 2: Update program statuses (Not open → Open, Open/In progress → Finished)
      const statusResults =
        await programStatusService.updateAllProgramStatuses();

      if (statusResults && statusResults.length > 0) {
        const successfulTransitions = statusResults.filter((r) => r.success);
        totalTransitions = successfulTransitions.length;

        if (totalTransitions > 0) {
          const opened = successfulTransitions.filter(
            (r) => r.action === "OPENED"
          ).length;
          const finished = successfulTransitions.filter(
            (r) => r.action === "FINISHED"
          ).length;

          logger.info(
            `✅ Bulk program transitions: ${opened} opened, ${finished} finished (total: ${totalTransitions})`
          );
        }
      }

      // STEP 3: Fix step status inconsistencies for all active programs
      const result =
        await phaseTransitionService.fixAllProgramsInconsistencies();

      if (result.success) {
        const { totalFixesApplied, programsWithInconsistencies } =
          result.data.summary;

        if (totalFixesApplied > 0) {
          logger.info(
            `Bulk auto-update completed: ${totalFixesApplied} step fixes applied across ${programsWithInconsistencies} programs`
          );
        }

        // Mark bulk update as done
        cache.markAsUpdated(BULK_UPDATE_KEY);

        // Mark individual programs as updated too
        if (result.data.detailedResults) {
          const programIds = result.data.detailedResults
            .map((r) => r.programId?.toString())
            .filter(Boolean);
          cache.markMultipleAsUpdated(programIds);
        }
      }

      return {
        success: true,
        programTransitions: totalTransitions,
        stepFixes: result.success ? result.data.summary.totalFixesApplied : 0,
      };
    } catch (err) {
      logger.error(`Failed to auto-update programs in bulk: ${err.message}`);
      // Mark as updated anyway to avoid repeated failures
      cache.markAsUpdated(BULK_UPDATE_KEY);
      throw err;
    }
  })();

  // Wait for completion if blocking mode
  if (blocking) {
    await updatePromise;
  }
  // Otherwise, let it run in background
}

/**
 * Middleware variant that waits for update to complete
 * Useful for critical operations where you need guaranteed fresh data
 */
function autoUpdateProgramStatusesBlocking(options = {}) {
  return autoUpdateProgramStatuses({ ...options, blocking: true });
}

/**
 * Middleware variant for updating all active programs
 * Use on list/dashboard routes
 */
function autoUpdateAllPrograms(options = {}) {
  return autoUpdateProgramStatuses({ ...options, updateAll: true });
}

/**
 * Get cache statistics (useful for monitoring)
 */
function getCacheStats() {
  return cache.getStats();
}

/**
 * Clear the cache (useful for testing or manual interventions)
 */
function clearCache() {
  cache.clear();
}

// Export middleware and utilities
module.exports = {
  autoUpdateProgramStatuses,
  autoUpdateProgramStatusesBlocking,
  autoUpdateAllPrograms,
  getCacheStats,
  clearCache,
};
