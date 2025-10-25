const logger = require("../logger");
const phaseTransitionService = require("../services/PhaseTransitionService");
const asyncHandler = require("../middlewares/asyncHandler");
const PreselectedCandidatesNotFoundError = require("../exceptions/preselection/PreselectedCandidatesNotFoundError");
const PreselectionFetchError = require("../exceptions/preselection/PreselectionFetchError");

class PhaseTransitionController {
  /**
   * Manually trigger transition to preselection phase for a specific project
   */
  triggerPreselectionTransition = asyncHandler(async (req, res) => {
    try {
      const { programId, projectId } = req.params;

      logger.info(
        `Manual preselection transition triggered for program ${programId}, project ${projectId}`
      );

      const result = await phaseTransitionService.transitionToPreselectionPhase(
        programId,
        projectId
      );

      return res.status(200).json({
        status: true,
        message: "Phase transition to preselection completed",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in manual preselection transition: ${error.message}`);
      return res.status(500).json({
        status: false,
        message: "Error during phase transition",
        error: error.message,
      });
    }
  });

  /**
   * Transition a project to selection step when it has been preselected
   */
  triggerPreselectedToSelectionTransition = asyncHandler(async (req, res) => {
    try {
      const { programId, projectId } = req.params;

      logger.info(
        `Manual transition to selection step triggered for preselected project ${projectId} in program ${programId}`
      );

      const result = await phaseTransitionService.transitionToSelectionStep(
        programId,
        projectId
      );

      return res.status(200).json({
        status: true,
        message:
          "Transition to selection step completed - project is now preselected",
        data: result,
      });
    } catch (error) {
      logger.error(
        `Error in preselected to selection transition: ${error.message}`
      );
      return res.status(500).json({
        status: false,
        message: "Error during transition to selection step",
        error: error.message,
      });
    }
  });

  /**
   * Manually trigger transition to selection phase for all projects
   * in a program where preselection phase has ended
   */
  triggerSelectionTransition = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      logger.info(
        `Manual selection transition triggered for program ${programId}`
      );

      const result = await phaseTransitionService.transitionToSelectionPhase(
        programId
      );

      return res.status(200).json({
        status: true,
        message: "Phase transition to selection completed",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in manual selection transition: ${error.message}`);
      return res.status(500).json({
        status: false,
        message: "Error during phase transition",
        error: error.message,
      });
    }
  });

  /**
   * Process all automatic transitions for all programs
   * This route can be called by a cron job
   */
  processAllAutomaticTransitions = asyncHandler(async (req, res) => {
    try {
      logger.info("Processing all automatic phase transitions");

      const results =
        await phaseTransitionService.processAllAutomaticTransitions();

      const successCount = results.filter((r) => r.success).length;
      const totalCount = results.length;

      return res.status(200).json({
        status: true,
        message: `Automatic phase transitions processing completed`,
        data: {
          summary: {
            totalPrograms: totalCount,
            successfulTransitions: successCount,
            failedTransitions: totalCount - successCount,
          },
          details: results,
        },
      });
    } catch (error) {
      logger.error(
        `Error in automatic transitions processing: ${error.message}`
      );
      return res.status(500).json({
        status: false,
        message: "Error during automatic transitions processing",
        error: error.message,
      });
    }
  });

  /**
   * Get phase status for a given program
   */
  getProgramPhaseStatus = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      // Get program phase information
      const PhaseProgram = require("../models/PhaseProgram");
      const ProgramProject = require("../models/ProgramProject");

      const phasePrograms = await PhaseProgram.find({ programId })
        .populate("phaseId")
        .sort({ order: 1 });

      const programProjects = await ProgramProject.find({ programId }).populate(
        "phases_status.phaseId phases_status.steps.stepId"
      );

      // Analyze current statuses
      const phaseAnalysis = phasePrograms.map((phaseProgram) => {
        const now = new Date();
        const isPhaseActive =
          phaseProgram.startDate <= now && phaseProgram.endDate >= now;
        const isPhaseExpired = phaseProgram.endDate < now;

        // Count projects in this phase
        const projectsInPhase = programProjects.filter((pp) =>
          pp.phases_status.some(
            (ps) =>
              ps.phaseId._id.toString() ===
                phaseProgram.phaseId._id.toString() &&
              ps.status === "in progress"
          )
        ).length;

        return {
          phaseId: phaseProgram.phaseId._id,
          phaseName: phaseProgram.phaseId.name,
          startDate: phaseProgram.startDate,
          endDate: phaseProgram.endDate,
          status: phaseProgram.status,
          isActive: isPhaseActive,
          isExpired: isPhaseExpired,
          projectsInPhase,
          canTransition: isPhaseExpired && projectsInPhase > 0,
        };
      });

      return res.status(200).json({
        status: true,
        message: "Phase status retrieved successfully",
        data: {
          programId,
          totalProjects: programProjects.length,
          phases: phaseAnalysis,
        },
      });
    } catch (error) {
      logger.error(`Error getting program phase status: ${error.message}`);
      return res.status(500).json({
        status: false,
        message: "Error retrieving phase status",
        error: error.message,
      });
    }
  });

  /**
   * Mark participant as ready for selection (individual status)
   * Called when participant completes their index calculation during preselection
   */
  markParticipantReadyForSelection = asyncHandler(async (req, res) => {
    try {
      const { participantId } = req.params;

      logger.info(
        `Manual request to mark participant ${participantId} as ready for selection`
      );

      const result =
        await phaseTransitionService.markParticipantReadyForSelection(
          participantId
        );

      return res.status(200).json({
        status: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      logger.error(
        `Error marking participant ready for selection: ${error.message}`
      );
      return res.status(500).json({
        status: false,
        message: "Error marking participant ready for selection",
        error: error.message,
      });
    }
  });

  /**
   * Get all preselected candidates for a specific program
   */
  getPreselectedCandidates = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      logger.info(
        `Request to get preselected candidates for program ${programId}`
      );

      const result = await phaseTransitionService.getPreselectedCandidates(
        programId
      );

      return res.status(200).json({
        status: true,
        message: "Preselected candidates retrieved successfully",
        data: result.data,
      });
    } catch (error) {
      logger.error(`Error getting preselected candidates: ${error.message}`);

      if (error instanceof PreselectedCandidatesNotFoundError) {
        return res.status(404).json({
          status: false,
          message: error.message,
          code: error.code,
          programId: error.programId,
        });
      }

      if (error instanceof PreselectionFetchError) {
        return res.status(500).json({
          status: false,
          message: error.message,
          code: error.code,
          programId: error.programId,
        });
      }

      return res.status(500).json({
        status: false,
        message: "Error retrieving preselected candidates",
        error: error.message,
      });
    }
  });

  /**
   * Manually trigger candidature phase transition for a specific program
   * This will end the candidature phase and activate preselection
   */
  triggerCandidatureTransition = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      logger.info(
        `Manual candidature transition triggered for program ${programId}`
      );

      const result = await phaseTransitionService.processAutomaticCandidatureTransition(
        programId
      );

      return res.status(200).json({
        status: result.success,
        message: result.message,
        data: result.data || null,
      });
    } catch (error) {
      logger.error(`Error in manual candidature transition: ${error.message}`);
      return res.status(500).json({
        status: false,
        message: "Error during candidature phase transition",
        error: error.message,
      });
    }
  });

  /**
   * Process automatic step transitions for a specific program
   * Test endpoint to manually trigger transitions for a single program
   */
  processAutomaticTransitionsForProgram = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      logger.info(
        `Manual automatic step transitions triggered for program ${programId}`
      );

      const result = await phaseTransitionService.processAutomaticStepTransitions(
        programId
      );

      return res.status(200).json({
        status: result.success,
        message: result.message,
        data: result.data || null,
      });
    } catch (error) {
      logger.error(
        `Error in automatic step transitions for program: ${error.message}`
      );
      return res.status(500).json({
        status: false,
        message: "Error during automatic step transitions",
        error: error.message,
      });
    }
  });

  /**
   * Test endpoint to check program step status
   * Useful for debugging transition issues
   */
  getProgramStepStatus = asyncHandler(async (req, res) => {
    try {
      const { programId } = req.params;

      const ProgramStep = require("../models/ProgramStep");
      const ProgramProject = require("../models/ProgramProject");
      const ProgramProjectStep = require("../models/ProgramProjectStep");
      const Phase = require("../models/Phase");
      const Step = require("../models/Step");

      // Get all program steps
      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({ startDate: 1 });

      // Get all program projects
      const programProjects = await ProgramProject.find({ programId });

      // Get identification phase
      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      let candidatureStepInfo = null;
      let preselectedStepInfo = null;

      if (identificationPhase) {
        const candidatureStep = await Step.findOne({
          phaseId: identificationPhase._id,
          name: { $regex: /candidature|application/i },
        });

        const preselectedStep = await Step.findOne({
          phaseId: identificationPhase._id,
          name: { $regex: /pre.?selected/i },
        });

        if (candidatureStep) {
          // Get all project steps for candidature
          const candidatureProjectSteps = await ProgramProjectStep.find({
            programProjectId: { $in: programProjects.map((pp) => pp._id) },
            stepId: candidatureStep._id,
          });

          candidatureStepInfo = {
            stepId: candidatureStep._id,
            stepName: candidatureStep.name,
            totalProjects: programProjects.length,
            projectsWithStep: candidatureProjectSteps.length,
            statusBreakdown: {
              completed: candidatureProjectSteps.filter(
                (ps) => ps.status === "completed"
              ).length,
              pending_action: candidatureProjectSteps.filter(
                (ps) => ps.status === "pending_action"
              ).length,
              pending_review: candidatureProjectSteps.filter(
                (ps) => ps.status === "pending_review"
              ).length,
              locked: candidatureProjectSteps.filter(
                (ps) => ps.status === "locked"
              ).length,
            },
          };
        }

        if (preselectedStep) {
          // Get all project steps for preselected
          const preselectedProjectSteps = await ProgramProjectStep.find({
            programProjectId: { $in: programProjects.map((pp) => pp._id) },
            stepId: preselectedStep._id,
          });

          preselectedStepInfo = {
            stepId: preselectedStep._id,
            stepName: preselectedStep.name,
            totalProjects: programProjects.length,
            projectsWithStep: preselectedProjectSteps.length,
            statusBreakdown: {
              completed: preselectedProjectSteps.filter(
                (ps) => ps.status === "completed"
              ).length,
              pending_action: preselectedProjectSteps.filter(
                (ps) => ps.status === "pending_action"
              ).length,
              pending_review: preselectedProjectSteps.filter(
                (ps) => ps.status === "pending_review"
              ).length,
              locked: preselectedProjectSteps.filter(
                (ps) => ps.status === "locked"
              ).length,
            },
          };
        }
      }

      const now = new Date();
      const stepSummary = programSteps.map((ps) => ({
        stepId: ps.step._id,
        stepName: ps.step.name,
        startDate: ps.startDate,
        endDate: ps.endDate,
        isActive: ps.startDate <= now && ps.endDate >= now,
        hasEnded: ps.endDate < now,
        daysUntilEnd: Math.ceil((ps.endDate - now) / (1000 * 60 * 60 * 24)),
      }));

      return res.status(200).json({
        status: true,
        message: "Program step status retrieved successfully",
        data: {
          programId,
          totalProjects: programProjects.length,
          currentTime: now,
          programSteps: stepSummary,
          candidatureStep: candidatureStepInfo,
          preselectedStep: preselectedStepInfo,
        },
      });
    } catch (error) {
      logger.error(`Error getting program step status: ${error.message}`);
      return res.status(500).json({
        status: false,
        message: "Error retrieving program step status",
        error: error.message,
      });
    }
  });
}

module.exports = new PhaseTransitionController();
