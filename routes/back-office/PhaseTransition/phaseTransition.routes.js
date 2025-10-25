const express = require("express");
const router = express.Router();
const phaseTransitionController = require("../../../controllers/phaseTransition.controller");
const phaseTransitionJob = require("../../../jobs/phaseTransitionJob");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Phase transition routes
router.post(
  "/preselection/:programId/:projectId",
  phaseTransitionController.triggerPreselectionTransition
);

// Transition a project to selection step when it has been preselected
router.post(
  "/preselected-to-selection/:programId/:projectId",
  phaseTransitionController.triggerPreselectedToSelectionTransition
);

router.post(
  "/selection/:programId",
  phaseTransitionController.triggerSelectionTransition
);

// Candidature phase transition
router.post(
  "/candidature/:programId",
  phaseTransitionController.triggerCandidatureTransition
);

router.post(
  "/process-all",
  phaseTransitionController.processAllAutomaticTransitions
);

// Process automatic transitions for a specific program
router.post(
  "/process-program/:programId",
  phaseTransitionController.processAutomaticTransitionsForProgram
);

router.get(
  "/status/:programId",
  phaseTransitionController.getProgramPhaseStatus
);

// Test endpoint to check program step status
router.get(
  "/step-status/:programId",
  phaseTransitionController.getProgramStepStatus
);

// Get preselected candidates for a program
router.get(
  "/preselected-candidates/:programId",
  phaseTransitionController.getPreselectedCandidates
);

// Participant individual status
router.post(
  "/participant/:participantId/ready-for-selection",
  phaseTransitionController.markParticipantReadyForSelection
);

// Cron job management routes
router.get(
  "/job/status",
  asyncHandler(async (req, res) => {
    const status = phaseTransitionJob.getStatus();
    return res.status(200).json({
      status: true,
      message: "Phase transition job status",
      data: status,
    });
  })
);

router.post(
  "/job/run-now",
  asyncHandler(async (req, res) => {
    try {
      await phaseTransitionJob.runNow();
      return res.status(200).json({
        status: true,
        message: "Phase transition job executed successfully",
        data: {
          executedAt: new Date(),
          manual: true,
        },
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Error executing job",
        error: error.message,
      });
    }
  })
);

router.post(
  "/job/start",
  asyncHandler(async (req, res) => {
    phaseTransitionJob.start();
    return res.status(200).json({
      status: true,
      message: "Phase transition cron job started",
      data: phaseTransitionJob.getStatus(),
    });
  })
);

router.post(
  "/job/stop",
  asyncHandler(async (req, res) => {
    phaseTransitionJob.stop();
    return res.status(200).json({
      status: true,
      message: "Phase transition cron job stopped",
      data: phaseTransitionJob.getStatus(),
    });
  })
);

module.exports = router;
