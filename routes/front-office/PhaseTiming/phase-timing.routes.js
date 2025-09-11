const express = require("express");
const router = express.Router();
const phaseTimingService = require("../../../services/PhaseTimingService");
const logger = require("../../../logger");

/**
 * @route GET /api/phase-timing/:programId/phases
 * @desc Get all phases with calculated timing for a program
 * @access Private
 */
router.get("/:programId/phases", async (req, res) => {
  try {
    const { programId } = req.params;
    logger.info(`Request received for phases timing: ${programId}`);

    const phases = await phaseTimingService.getPhasesWithTiming(programId);

    return res.status(200).json({
      status: true,
      message: "Phases with timing retrieved successfully",
      data: {
        programId,
        phases,
        count: phases.length,
      },
    });
  } catch (error) {
    logger.error(`Error getting phases timing: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting phases timing",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/phase-timing/:programId/phases/:phaseId
 * @desc Get specific phase with calculated timing
 * @access Private
 */
router.get("/:programId/phases/:phaseId", async (req, res) => {
  try {
    const { programId, phaseId } = req.params;
    logger.info(
      `Request received for phase timing: ${phaseId} in program: ${programId}`
    );

    const phase = await phaseTimingService.getPhaseWithTiming(
      phaseId,
      programId
    );

    return res.status(200).json({
      status: true,
      message: "Phase with timing retrieved successfully",
      data: phase,
    });
  } catch (error) {
    logger.error(`Error getting phase timing: ${error.message}`);

    const status = error.message.includes("not found") ? 404 : 500;
    return res.status(status).json({
      status: false,
      message: error.message.includes("not found")
        ? "Phase not found"
        : "An error occurred while getting phase timing",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/phase-timing/:programId/timeline
 * @desc Get program timeline with phases and steps grouped
 * @access Private
 */
router.get("/:programId/timeline", async (req, res) => {
  try {
    const { programId } = req.params;
    logger.info(`Request received for program timeline: ${programId}`);

    const timeline = await phaseTimingService.getProgramStepsGroupedByPhase(
      programId
    );

    return res.status(200).json({
      status: true,
      message: "Program timeline retrieved successfully",
      data: timeline,
    });
  } catch (error) {
    logger.error(`Error getting program timeline: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting program timeline",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/phase-timing/:programId/summary
 * @desc Get program timeline summary
 * @access Private
 */
router.get("/:programId/summary", async (req, res) => {
  try {
    const { programId } = req.params;
    logger.info(`Request received for program timeline summary: ${programId}`);

    const summary = await phaseTimingService.getProgramTimelineSummary(
      programId
    );

    return res.status(200).json({
      status: true,
      message: "Program timeline summary retrieved successfully",
      data: summary,
    });
  } catch (error) {
    logger.error(`Error getting program timeline summary: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting program timeline summary",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/phase-timing/:programId/current-phase
 * @desc Get current active phase for a program
 * @access Private
 */
router.get("/:programId/current-phase", async (req, res) => {
  try {
    const { programId } = req.params;
    logger.info(`Request received for current active phase: ${programId}`);

    const currentPhase = await phaseTimingService.getCurrentActivePhase(
      programId
    );

    return res.status(200).json({
      status: true,
      message: currentPhase
        ? "Current active phase retrieved successfully"
        : "No active phase found",
      data: currentPhase,
    });
  } catch (error) {
    logger.error(`Error getting current active phase: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting current active phase",
      error: error.message,
    });
  }
});

module.exports = router;
