/**
 * Unit tests for autoUpdateProgramStatuses middleware
 */

// Mock setInterval BEFORE loading the module to prevent actual timers
const mockSetInterval = jest.fn(() => ({ unref: jest.fn() }));
global.setInterval = mockSetInterval;

const {
  autoUpdateProgramStatuses,
  autoUpdateAllPrograms,
  autoUpdateProgramStatusesBlocking,
  getCacheStats,
  clearCache,
} = require("../../middlewares/autoUpdateProgramStatuses");

const phaseTransitionService = require("../../services/PhaseTransitionService");
const programStatusService = require("../../services/ProgramStatusService");
const logger = require("../../logger");

// Mock dependencies
jest.mock("../../services/PhaseTransitionService");
jest.mock("../../services/ProgramStatusService");
jest.mock("../../logger");

describe("autoUpdateProgramStatuses Middleware", () => {
  let req, res, next;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    clearCache();

    // Setup request, response, and next mocks
    req = {
      params: {},
    };
    res = {};
    next = jest.fn();

    // Mock programStatusService methods
    programStatusService.checkProgramStatus = jest.fn().mockResolvedValue({
      programId: "test_program_123",
      programName: "Test Program",
      currentStatus: "Open",
      recommendedStatus: "Open",
      needsUpdate: false,
      reason: "No change necessary",
    });

    programStatusService.openProgram = jest.fn().mockResolvedValue({
      _id: "test_program_123",
      status: "Open",
    });

    programStatusService.finishProgram = jest.fn().mockResolvedValue({
      _id: "test_program_123",
      status: "Finished",
    });

    programStatusService.updateAllProgramStatuses = jest
      .fn()
      .mockResolvedValue([]);

    // Mock phaseTransitionService methods
    phaseTransitionService.fixStepStatusInconsistencies = jest
      .fn()
      .mockResolvedValue({
        success: true,
        message: "No fixes needed",
        data: { fixesApplied: 0, fixes: [] },
      });

    phaseTransitionService.fixAllProgramsInconsistencies = jest
      .fn()
      .mockResolvedValue({
        success: true,
        message: "No fixes needed",
        data: {
          summary: {
            totalProgramsScanned: 0,
            totalFixesApplied: 0,
            programsWithInconsistencies: 0,
          },
          detailedResults: [],
        },
      });
  });

  describe("Single Program Update", () => {
    test("should extract programId from req.params and trigger update", async () => {
      req.params.programId = "test_program_123";

      const middleware = autoUpdateProgramStatuses();
      await middleware(req, res, next);

      // Should call next() immediately (non-blocking)
      expect(next).toHaveBeenCalled();

      // Wait a bit for async operation
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Should have called the service
      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledWith("test_program_123");
    });

    test("should extract id from req.params if programId not present", async () => {
      req.params.id = "test_program_456";

      const middleware = autoUpdateProgramStatuses();
      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledWith("test_program_456");
    });

    test("should use cache and skip update within TTL window", async () => {
      req.params.programId = "test_program_cached";

      const middleware = autoUpdateProgramStatuses();

      // First call - should trigger update
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(1);

      // Second call immediately - should use cache
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Still only 1 call (cached)
      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(1);
    });

    test("should log when fixes are applied", async () => {
      req.params.programId = "program_with_fixes";

      phaseTransitionService.fixStepStatusInconsistencies = jest
        .fn()
        .mockResolvedValue({
          success: true,
          message: "Fixed 3 inconsistencies",
          data: {
            fixesApplied: 3,
            fixes: [
              {
                stepName: "Candidature",
                previousStatus: "pending",
                newStatus: "completed",
              },
            ],
          },
        });

      const middleware = autoUpdateProgramStatuses();
      await middleware(req, res, next);

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining(
          "Auto-updated program program_with_fixes: 3 step fixes applied"
        )
      );
    });
  });

  describe("Bulk Update - All Programs", () => {
    test("should trigger bulk update for all programs", async () => {
      const middleware = autoUpdateAllPrograms();
      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixAllProgramsInconsistencies
      ).toHaveBeenCalled();
    });

    test("should use cache for bulk updates", async () => {
      const middleware = autoUpdateAllPrograms();

      // First call
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixAllProgramsInconsistencies
      ).toHaveBeenCalledTimes(1);

      // Second call immediately - should use cache
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Still only 1 call (cached)
      expect(
        phaseTransitionService.fixAllProgramsInconsistencies
      ).toHaveBeenCalledTimes(1);
    });

    test("should log bulk update results", async () => {
      phaseTransitionService.fixAllProgramsInconsistencies = jest
        .fn()
        .mockResolvedValue({
          success: true,
          message: "Fixed inconsistencies",
          data: {
            summary: {
              totalProgramsScanned: 10,
              totalFixesApplied: 15,
              programsWithInconsistencies: 5,
            },
            detailedResults: [
              { programId: "program1" },
              { programId: "program2" },
            ],
          },
        });

      const middleware = autoUpdateAllPrograms();
      await middleware(req, res, next);

      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining("15 step fixes applied across 5 programs")
      );
    });
  });

  describe("Blocking Mode", () => {
    test("should wait for update to complete in blocking mode", async () => {
      req.params.programId = "blocking_test";

      let serviceCallCompleted = false;
      phaseTransitionService.fixStepStatusInconsistencies = jest
        .fn()
        .mockImplementation(async () => {
          await new Promise((resolve) => setTimeout(resolve, 50));
          serviceCallCompleted = true;
          return {
            success: true,
            data: { fixesApplied: 0 },
          };
        });

      const middleware = autoUpdateProgramStatusesBlocking();

      // In blocking mode, next() should be called AFTER service completes
      await middleware(req, res, next);

      expect(serviceCallCompleted).toBe(true);
      expect(next).toHaveBeenCalled();
    });

    test("should still call next() even if blocking update fails", async () => {
      req.params.programId = "failing_blocking";

      phaseTransitionService.fixStepStatusInconsistencies = jest
        .fn()
        .mockRejectedValue(new Error("Service error"));

      const middleware = autoUpdateProgramStatusesBlocking();
      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe("Cache Management", () => {
    test("should return cache statistics", () => {
      const stats = getCacheStats();

      expect(stats).toHaveProperty("totalEntries");
      expect(stats).toHaveProperty("ttlMinutes");
      expect(typeof stats.totalEntries).toBe("number");
      expect(typeof stats.ttlMinutes).toBe("number");
    });

    test("should clear cache", async () => {
      req.params.programId = "cache_test";

      const middleware = autoUpdateProgramStatuses();

      // First call
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(1);

      // Clear cache
      clearCache();

      // Second call after clear - should trigger update again
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(2);
    });

    test("should track multiple programs in cache", async () => {
      const middleware = autoUpdateProgramStatuses();

      // Update program 1
      req.params.programId = "program1";
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Update program 2
      req.params.programId = "program2";
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      const stats = getCacheStats();
      expect(stats.totalEntries).toBeGreaterThan(0);
    });
  });

  describe("Custom Configuration", () => {
    test("should accept custom TTL", async () => {
      req.params.programId = "custom_ttl_test";

      // Very short TTL for testing
      const middleware = autoUpdateProgramStatuses({ ttl: 100 }); // 100ms

      // First call
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(1);

      // Wait for TTL to expire
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Second call after TTL - should trigger update again
      await middleware(req, res, next);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalledTimes(2);
    });
  });

  describe("Edge Cases", () => {
    test("should handle missing programId gracefully", async () => {
      // No programId or id in params
      req.params = {};

      const middleware = autoUpdateProgramStatuses();
      await middleware(req, res, next);

      // Should still call next
      expect(next).toHaveBeenCalled();

      // Should not call service
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).not.toHaveBeenCalled();
    });

    test("should handle service returning unsuccessful result", async () => {
      req.params.programId = "unsuccessful_program";

      phaseTransitionService.fixStepStatusInconsistencies = jest
        .fn()
        .mockResolvedValue({
          success: false,
          message: "Program not found",
        });

      const middleware = autoUpdateProgramStatuses();
      await middleware(req, res, next);

      expect(next).toHaveBeenCalled();

      await new Promise((resolve) => setTimeout(resolve, 10));

      // Should not crash, just mark as updated anyway
      expect(
        phaseTransitionService.fixStepStatusInconsistencies
      ).toHaveBeenCalled();
    });
  });
});
