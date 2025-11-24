const logger = require("../logger");
const phaseTransitionService = require("../services/PhaseTransitionService");
const asyncHandler = require("../middlewares/asyncHandler");

class PhaseTransitionController {
  /**
   * Check step status consistency for ALL active programs
   * GET /api/programs/phase-transitions/check-all-consistency
   */
  checkAllProgramsConsistency = asyncHandler(async (req, res) => {
    logger.info("Checking step status consistency for all active programs");

    const result = await phaseTransitionService.checkAllProgramsConsistency();

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Fix step status inconsistencies for ALL active programs
   * POST /api/programs/phase-transitions/fix-all-inconsistencies
   */
  fixAllProgramsInconsistencies = asyncHandler(async (req, res) => {
    logger.info("Fixing step status inconsistencies for all active programs");

    const result = await phaseTransitionService.fixAllProgramsInconsistencies();

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Check step status consistency for a program
   * GET /api/programs/:programId/phase-transitions/check-consistency
   */
  checkStepStatusConsistency = asyncHandler(async (req, res) => {
    const { programId } = req.params;

    logger.info(`Checking step status consistency for program: ${programId}`);

    const result = await phaseTransitionService.checkStepStatusConsistency(
      programId
    );

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Step status consistency check completed",
      data: result.data,
    });
  });

  /**
   * Fix step status inconsistencies for a program
   * POST /api/programs/:programId/phase-transitions/fix-inconsistencies
   */
  fixStepStatusInconsistencies = asyncHandler(async (req, res) => {
    const { programId } = req.params;

    logger.info(`Fixing step status inconsistencies for program: ${programId}`);

    const result = await phaseTransitionService.fixStepStatusInconsistencies(
      programId
    );

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Trigger automatic transitions for a specific program
   * POST /api/programs/:programId/phase-transitions/trigger-automatic
   */
  triggerAutomaticTransitions = asyncHandler(async (req, res) => {
    const { programId } = req.params;

    logger.info(`Triggering automatic transitions for program: ${programId}`);

    const result = await phaseTransitionService.processAutomaticStepTransitions(
      programId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Trigger automatic transitions for all active programs
   * POST /api/programs/phase-transitions/trigger-all-automatic
   */
  triggerAllAutomaticTransitions = asyncHandler(async (req, res) => {
    logger.info("Triggering automatic transitions for all active programs");

    const results = await phaseTransitionService.processAllAutomaticTransitions();

    const successCount = results.filter((r) => r.success).length;
    const totalCount = results.length;

    return res.status(200).json({
      success: true,
      message: `Processed ${successCount}/${totalCount} programs successfully`,
      data: {
        totalPrograms: totalCount,
        successfulTransitions: successCount,
        failedTransitions: totalCount - successCount,
        details: results,
      },
    });
  });

  /**
   * Transition a project to preselection phase
   * POST /api/programs/:programId/projects/:projectId/phase-transitions/to-preselection
   */
  transitionToPreselectionPhase = asyncHandler(async (req, res) => {
    const { programId, projectId } = req.params;

    logger.info(
      `Transitioning project ${projectId} to preselection phase in program ${programId}`
    );

    const result = await phaseTransitionService.transitionToPreselectionPhase(
      programId,
      projectId
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Transition a project to selection step
   * POST /api/programs/:programId/projects/:projectId/phase-transitions/to-selection
   */
  transitionToSelectionStep = asyncHandler(async (req, res) => {
    const { programId, projectId } = req.params;

    logger.info(
      `Transitioning project ${projectId} to selection step in program ${programId}`
    );

    const result = await phaseTransitionService.transitionToSelectionStep(
      programId,
      projectId
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  });

  /**
   * Get preselected candidates for a program
   * GET /api/programs/:programId/phase-transitions/preselected-candidates
   */
  getPreselectedCandidates = asyncHandler(async (req, res) => {
    const { programId } = req.params;

    logger.info(`Fetching preselected candidates for program: ${programId}`);

    const result = await phaseTransitionService.getPreselectedCandidates(
      programId
    );

    return res.status(200).json({
      success: true,
      message: "Preselected candidates fetched successfully",
      data: result.data,
    });
  });
}

module.exports = new PhaseTransitionController();
