const logger = require("../logger");
const ProgramProject = require("../models/ProgramProject");
const Phase = require("../models/Phase");
const Step = require("../models/Step");
const Participant = require("../models/Participant");
const { ParticipantStatus } = require("../utils/enum");
const PreselectedCandidatesNotFoundError = require("../exceptions/preselection/PreselectedCandidatesNotFoundError");
const PreselectionFetchError = require("../exceptions/preselection/PreselectionFetchError");

class PhaseTransitionService {
  /**
   * Transition a project from application to preselection phase
   * @param {String} programId - Program ID
   * @param {String} projectId - Project ID
   * @returns {Promise<Object>} Transition result
   */
  async transitionToPreselectionPhase(programId, projectId) {
    try {
      logger.info(
        `Transitioning to preselection phase for project ${projectId} in program ${programId}`
      );

      // 1. Find the ProgramProject
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).populate("phases_status.phaseId phases_status.steps.stepId");

      if (!programProject) {
        throw new Error(
          `ProgramProject not found for program ${programId} and project ${projectId}`
        );
      }

      // 2. Find the "Identification of the Beneficiaries" phase which contains the steps
      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      if (!identificationPhase) {
        logger.warn(`Identification of the Beneficiaries phase not found`);
        return { success: false, message: "Identification phase not found" };
      }

      // 3. Find the steps within this phase
      const candidatureStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /candidature|application/i },
      });

      const preselectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /pre.?selected/i },
      });

      if (!candidatureStep || !preselectedStep) {
        logger.warn(
          `Required steps not found - Candidature: ${!!candidatureStep}, Pre-selected: ${!!preselectedStep}`
        );
        return { success: false, message: "Required steps not found" };
      }

      // 4. Find or create the phase status for the identification phase
      let identificationPhaseStatus = programProject.phases_status.find(
        (phase) =>
          phase.phaseId._id.toString() === identificationPhase._id.toString()
      );

      if (!identificationPhaseStatus) {
        // Create new phase status
        identificationPhaseStatus = {
          phaseId: identificationPhase._id,
          status: "in_progress",
          steps: [],
        };
        programProject.phases_status.push(identificationPhaseStatus);
      }

      // 5. Find or create step statuses
      let candidatureStepStatus = identificationPhaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === candidatureStep._id.toString() ||
          step.stepId.toString() === candidatureStep._id.toString()
      );

      let preselectedStepStatus = identificationPhaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === preselectedStep._id.toString() ||
          step.stepId.toString() === preselectedStep._id.toString()
      );

      // 6. Mark candidature step as completed
      if (candidatureStepStatus) {
        candidatureStepStatus.status = "completed";
      } else {
        identificationPhaseStatus.steps.push({
          stepId: candidatureStep._id,
          status: "completed",
        });
      }

      // 7. Mark preselected step as in progress
      if (preselectedStepStatus) {
        preselectedStepStatus.status = "in_progress";
      } else {
        identificationPhaseStatus.steps.push({
          stepId: preselectedStep._id,
          status: "in_progress",
        });
      }

      // 8. Update phase status to in_progress
      identificationPhaseStatus.status = "in_progress";

      // 9. Save changes
      await programProject.save();

      logger.info(
        `Successfully transitioned project ${projectId} to preselection step`
      );

      return {
        success: true,
        message: "Transition to preselection step completed",
        data: {
          projectId,
          programId,
          previousPhase: candidatureStep.name,
          currentPhase: preselectedStep.name,
        },
      };
    } catch (error) {
      logger.error(
        `Error transitioning to preselection phase: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Automatically transition all projects from "Pre-selected" to "Selected"
   * based on program phase end dates
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Transition results
   */
  async transitionToSelectionPhase(programId) {
    try {
      logger.info(
        `Processing automatic transitions to selection phase for program ${programId}`
      );

      // 1. Find all PhaseProgram for this program
      const PhaseProgram = require("../models/PhaseProgram");
      const phasePrograms = await PhaseProgram.find({ programId })
        .populate("phaseId")
        .sort({ order: 1 });

      if (!phasePrograms || phasePrograms.length === 0) {
        logger.warn(`No phase programs found for program ${programId}`);
        return { success: false, message: "No phase programs found" };
      }

      // 2. Find "Identification of the Beneficiaries" phase
      const identificationPhaseProgram = phasePrograms.find((pp) =>
        pp.phaseId.name.match(/identification.*beneficiaries/i)
      );

      if (!identificationPhaseProgram) {
        logger.warn(`Identification phase not found for program ${programId}`);
        return { success: false, message: "Identification phase not found" };
      }

      const now = new Date();
      if (identificationPhaseProgram.endDate > now) {
        logger.info(
          `Identification phase not yet ended for program ${programId}. Ends at: ${identificationPhaseProgram.endDate}`
        );
        return {
          success: false,
          message: "Identification phase not yet ended",
          endDate: identificationPhaseProgram.endDate,
        };
      }

      // 3. Find the steps within the identification phase
      const preselectedStep = await Step.findOne({
        phaseId: identificationPhaseProgram.phaseId._id,
        name: { $regex: /pre.?selected/i },
      });

      const selectedStep = await Step.findOne({
        phaseId: identificationPhaseProgram.phaseId._id,
        name: { $regex: /^selected$/i },
      });

      if (!preselectedStep || !selectedStep) {
        logger.warn(`Required steps not found for program ${programId}`);
        return { success: false, message: "Required steps not found" };
      }

      // 4. Find all ProgramProject in preselection step
      const programProjects = await ProgramProject.find({
        programId,
        "phases_status.phaseId": identificationPhaseProgram.phaseId._id,
        "phases_status.status": "in_progress",
      });

      logger.info(
        `Found ${programProjects.length} projects in identification phase`
      );

      // 5. Transition each project from preselected step to selected step
      const transitionResults = await Promise.allSettled(
        programProjects.map(async (programProject) => {
          return this.transitionProjectStep(
            programProject,
            identificationPhaseProgram.phaseId._id,
            preselectedStep._id,
            selectedStep._id
          );
        })
      );

      const successfulTransitions = transitionResults.filter(
        (result) => result.status === "fulfilled"
      ).length;
      const failedTransitions = transitionResults.filter(
        (result) => result.status === "rejected"
      ).length;

      logger.info(
        `Step transition completed: ${successfulTransitions} successful, ${failedTransitions} failed`
      );

      return {
        success: true,
        message: `Transitioned ${successfulTransitions} projects to selection step`,
        data: {
          programId,
          successfulTransitions,
          failedTransitions,
          fromStep: preselectedStep.name,
          toStep: selectedStep.name,
        },
      };
    } catch (error) {
      logger.error(`Error transitioning to selection phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Transition a project from one step to another within the same phase
   * @param {Object} programProject - ProgramProject document
   * @param {String} phaseId - Phase ID containing the steps
   * @param {String} fromStepId - Current step ID
   * @param {String} toStepId - Target step ID
   * @returns {Promise<Object>} Transition result
   */
  async transitionProjectStep(programProject, phaseId, fromStepId, toStepId) {
    try {
      // Find the phase status
      const phaseStatus = programProject.phases_status.find(
        (phase) => phase.phaseId._id.toString() === phaseId.toString()
      );

      if (!phaseStatus) {
        throw new Error(`Phase status not found for phase ${phaseId}`);
      }

      // Find or create the current step status
      let fromStepStatus = phaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === fromStepId.toString() ||
          step.stepId.toString() === fromStepId.toString()
      );

      if (fromStepStatus) {
        fromStepStatus.status = "completed";
      } else {
        phaseStatus.steps.push({
          stepId: fromStepId,
          status: "completed",
        });
      }

      // Find or create the target step status
      let toStepStatus = phaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === toStepId.toString() ||
          step.stepId.toString() === toStepId.toString()
      );

      if (toStepStatus) {
        toStepStatus.status = "in_progress";
      } else {
        phaseStatus.steps.push({
          stepId: toStepId,
          status: "in_progress",
        });
      }

      // Save changes
      await programProject.save();

      return {
        success: true,
        projectId: programProject.projectId,
        phaseId,
        fromStepId,
        toStepId,
      };
    } catch (error) {
      logger.error(`Error transitioning project step: ${error.message}`);
      throw error;
    }
  }

  /**
   * Transition a project from one phase to another
   * @param {Object} programProject - ProgramProject document
   * @param {String} fromPhaseId - Current phase ID
   * @param {String} toPhaseId - Target phase ID
   * @param {String} fromStatus - Status to set for the from phase
   * @param {String} toStatus - Status to set for the to phase
   * @returns {Promise<Object>} Transition result
   */
  async transitionProjectToPhase(
    programProject,
    fromPhaseId,
    toPhaseId,
    fromStatus,
    toStatus
  ) {
    try {
      // 1. Mark source phase as finished
      const fromPhaseStatus = programProject.phases_status.find(
        (phase) => phase.phaseId.toString() === fromPhaseId.toString()
      );

      if (fromPhaseStatus) {
        fromPhaseStatus.status = fromStatus;
        fromPhaseStatus.steps.forEach((step) => {
          if (step.status === "in_progress") {
            step.status = "completed";
          }
        });
      }

      // 2. Activate destination phase
      let toPhaseStatus = programProject.phases_status.find(
        (phase) => phase.phaseId.toString() === toPhaseId.toString()
      );

      if (!toPhaseStatus) {
        // Create new phase if it doesn't exist
        const toPhaseSteps = await Step.find({ phaseId: toPhaseId });
        toPhaseStatus = {
          phaseId: toPhaseId,
          status: toStatus,
          steps: toPhaseSteps.map((step) => ({
            stepId: step._id,
            status: "in_progress",
          })),
        };
        programProject.phases_status.push(toPhaseStatus);
      } else {
        toPhaseStatus.status = toStatus;
      }

      // 3. Save
      await programProject.save();

      return {
        success: true,
        projectId: programProject.projectId,
        fromPhaseId,
        toPhaseId,
      };
    } catch (error) {
      logger.error(
        `Error transitioning project ${programProject.projectId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Check and execute automatic transitions for all programs
   * This method can be called periodically by a cron job
   * @returns {Promise<Array>} Transition results for all programs
   */
  async processAllAutomaticTransitions() {
    try {
      logger.info("Starting automatic phase transitions for all programs");

      // 1. Get all active programs
      const Program = require("../models/Program");
      const programs = await Program.find({ isActive: true });

      // 2. Process each program
      const results = await Promise.allSettled(
        programs.map(async (program) => {
          try {
            const result = await this.transitionToSelectionPhase(program._id);
            return {
              programId: program._id,
              programName: program.name,
              ...result,
            };
          } catch (error) {
            logger.error(
              `Error processing program ${program._id}: ${error.message}`
            );
            return {
              programId: program._id,
              programName: program.name,
              success: false,
              error: error.message,
            };
          }
        })
      );

      const processedResults = results.map((result) =>
        result.status === "fulfilled" ? result.value : result.reason
      );

      logger.info(
        `Completed automatic transitions for ${programs.length} programs`
      );

      return processedResults;
    } catch (error) {
      logger.error(`Error in processAllAutomaticTransitions: ${error.message}`);
      throw error;
    }
  }

  /**
   * Mark participant as ready for selection phase (individual status)
   * This is called when participant completes their index calculation
   * Note: This is different from program phase transition
   * @param {String} participantId - Participant ID
   * @returns {Promise<Object>} Update result
   */
  async markParticipantReadyForSelection(participantId) {
    try {
      logger.info(
        `Marking participant ${participantId} as ready for selection`
      );

      const participant = await Participant.findById(participantId);

      if (!participant) {
        throw new Error(`Participant not found: ${participantId}`);
      }

      // Individual participant status progression:
      // APPROVED → PRESELECTED (after index calc) → ready for selection
      if (participant.status === ParticipantStatus.PRESELECTED) {
        // Participant has completed preselection requirements
        // They are now ready for selection phase (when program phase changes)
        participant.readyForSelection = true;
        participant.readyForSelectionAt = new Date();
        await participant.save();

        logger.info(
          `Participant ${participantId} marked as ready for selection`
        );

        return {
          success: true,
          message: "Participant marked as ready for selection",
          data: {
            participantId,
            status: participant.status,
            readyForSelection: true,
            readyForSelectionAt: participant.readyForSelectionAt,
          },
        };
      }

      return {
        success: false,
        message: "Participant not in PRESELECTED status",
        data: {
          participantId,
          currentStatus: participant.status,
        },
      };
    } catch (error) {
      logger.error(
        `Error marking participant ready for selection: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all preselected candidates for a specific program
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Preselected candidates data
   */
  async getPreselectedCandidates(programId) {
    try {
      logger.info(`Fetching preselected candidates for program ${programId}`);

      // 1. Get participants with PRESELECTED status
      const preselectedParticipants = await Participant.find({
        programId,
        status: ParticipantStatus.PRESELECTED,
      })
        .populate("programId", "name acronym")
        .select("email tel code promoterName companyName status preselectedAt readyForSelection readyForSelectionAt eligibilityPercentage")
        .sort({ preselectedAt: -1 });

      // 2. Get additional statistics
      const totalParticipants = await Participant.countDocuments({ programId });
      const approvedParticipants = await Participant.countDocuments({
        programId,
        status: ParticipantStatus.APPROVED,
      });
      const readyForSelectionCount = await Participant.countDocuments({
        programId,
        status: ParticipantStatus.PRESELECTED,
        readyForSelection: true,
      });

      // 3. Group by selection readiness
      const readyForSelection = preselectedParticipants.filter(
        (p) => p.readyForSelection
      );
      const notReadyForSelection = preselectedParticipants.filter(
        (p) => !p.readyForSelection
      );

      logger.info(
        `Found ${preselectedParticipants.length} preselected candidates for program ${programId}`
      );

      // Check if any preselected candidates were found
      if (preselectedParticipants.length === 0) {
        throw new PreselectedCandidatesNotFoundError(programId);
      }

      return {
        success: true,
        data: {
          programId,
          programInfo: preselectedParticipants[0]?.programId || null,
          statistics: {
            totalParticipants,
            approvedParticipants,
            preselectedParticipants: preselectedParticipants.length,
            readyForSelectionCount,
            preselectionRate: totalParticipants > 0 
              ? ((preselectedParticipants.length / totalParticipants) * 100).toFixed(2)
              : 0,
          },
          candidates: {
            all: preselectedParticipants,
            readyForSelection,
            notReadyForSelection,
          },
        },
      };
    } catch (error) {
      logger.error(
        `Error fetching preselected candidates: ${error.message}`
      );
      
      if (error instanceof PreselectedCandidatesNotFoundError) {
        throw error;
      }
      
      throw new PreselectionFetchError(programId, error);
    }
  }
}

module.exports = new PhaseTransitionService();
