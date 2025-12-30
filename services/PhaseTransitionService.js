const logger = require("../logger");
const ProgramProject = require("../models/ProgramProject");
const Phase = require("../models/Phase");
const Step = require("../models/Step");
const ProgramStep = require("../models/ProgramStep");
const ProgramProjectStep = require("../models/ProgramProjectStep");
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
      });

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

      // 4. Update or create ProgramProjectStep for candidature step (mark as completed)
      await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId: programProject._id,
          stepId: candidatureStep._id,
        },
        {
          $set: {
            status: "completed",
            completedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      // 5. Update or create ProgramProjectStep for preselected step (mark as in progress)
      const preselectedStepDoc = await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId: programProject._id,
          stepId: preselectedStep._id,
        },
        {
          $set: {
            status: "pending_action",
          },
        },
        { upsert: true, new: true }
      );

      // Apply status style
      preselectedStepDoc.statusStyle = preselectedStepDoc.getStatusStyle();
      await preselectedStepDoc.save();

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
   * Transition a project to selection step when it has been preselected (index calculated)
   * This means the project has successfully completed the preselection process
   * @param {String} programId - Program ID
   * @param {String} projectId - Project ID
   * @returns {Promise<Object>} Transition result
   */
  async transitionToSelectionStep(programId, projectId) {
    try {
      logger.info(
        `Transitioning to selection step for preselected project ${projectId} in program ${programId}`
      );

      // 1. Find the ProgramProject
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      });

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
      const preselectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /pre.?selected/i },
      });

      const selectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /^selected$/i },
      });

      if (!preselectedStep || !selectedStep) {
        logger.warn(
          `Required steps not found - Pre-selected: ${!!preselectedStep}, Selected: ${!!selectedStep}`
        );
        return { success: false, message: "Required steps not found" };
      }

      // 4. Mark preselected step as completed (project is now preselected)
      await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId: programProject._id,
          stepId: preselectedStep._id,
        },
        {
          $set: {
            status: "completed",
            completedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      // 5. Mark selected step as in progress (project ready for selection)
      const selectedStepDoc = await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId: programProject._id,
          stepId: selectedStep._id,
        },
        {
          $set: {
            status: "pending_action",
          },
        },
        { upsert: true, new: true }
      );

      // Apply status style
      selectedStepDoc.statusStyle = selectedStepDoc.getStatusStyle();
      await selectedStepDoc.save();

      logger.info(
        `Successfully transitioned project ${projectId} to selection step (project is now preselected)`
      );

      return {
        success: true,
        message:
          "Transition to selection step completed - project is now preselected",
        data: {
          projectId,
          programId,
          previousStep: preselectedStep.name,
          currentStep: selectedStep.name,
          status: "preselected_ready_for_selection",
        },
      };
    } catch (error) {
      logger.error(`Error transitioning to selection step: ${error.message}`);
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

      // 1. Find the "Identification of the Beneficiaries" phase
      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      if (!identificationPhase) {
        logger.warn(`Identification phase not found for program ${programId}`);
        return { success: false, message: "Identification phase not found" };
      }

      // 2. Find all ProgramStep for this program and phase
      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({ startDate: 1 });

      if (!programSteps || programSteps.length === 0) {
        logger.warn(`No program steps found for program ${programId}`);
        return { success: false, message: "No program steps found" };
      }

      // 3. Find the preselection step program configuration
      const preselectionProgramStep = programSteps.find((ps) => {
        if (!ps.step) return false;
        return (
          ps.step.phaseId.toString() === identificationPhase._id.toString() &&
          ps.step.name.match(/pre.?selected/i)
        );
      });

      if (!preselectionProgramStep) {
        logger.warn(
          `Preselection program step not found for program ${programId}`
        );
        return {
          success: false,
          message: "Preselection program step not found",
        };
      }

      const now = new Date();
      if (preselectionProgramStep.endDate > now) {
        logger.info(
          `Preselection phase not yet ended for program ${programId}. Ends at: ${preselectionProgramStep.endDate}`
        );
        return {
          success: false,
          message: "Preselection phase not yet ended",
          endDate: preselectionProgramStep.endDate,
        };
      }

      // 4. Find the steps within the identification phase
      const preselectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /pre.?selected/i },
      });

      const selectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /^selected$/i },
      });

      if (!preselectedStep || !selectedStep) {
        logger.warn(`Required steps not found for program ${programId}`);
        return { success: false, message: "Required steps not found" };
      }

      // 5. Find all ProgramProject in preselection step
      const programProjects = await ProgramProject.find({
        programId,
      });

      logger.info(
        `Found ${programProjects.length} projects for program ${programId}`
      );

      // 6. Find all ProgramProjectSteps in preselected status
      const preselectedProjectSteps = await ProgramProjectStep.find({
        programProjectId: { $in: programProjects.map((pp) => pp._id) },
        stepId: preselectedStep._id,
        status: { $in: ["pending_action", "pending_review", "completed"] },
      });

      logger.info(
        `Found ${preselectedProjectSteps.length} projects in preselection step`
      );

      // 7. Transition each project from preselected step to selected step
      const transitionResults = await Promise.allSettled(
        preselectedProjectSteps.map(async (projectStep) => {
          return this.transitionProjectStep(
            projectStep.programProjectId,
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
   * @param {String} programProjectId - ProgramProject ID
   * @param {String} fromStepId - Current step ID
   * @param {String} toStepId - Target step ID
   * @returns {Promise<Object>} Transition result
   */
  async transitionProjectStep(programProjectId, fromStepId, toStepId) {
    try {
      // 1. Mark the current step as completed
      await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId,
          stepId: fromStepId,
        },
        {
          $set: {
            status: "completed",
            completedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      // 2. Mark the target step as in progress
      const toStepDoc = await ProgramProjectStep.findOneAndUpdate(
        {
          programProjectId,
          stepId: toStepId,
        },
        {
          $set: {
            status: "pending_action",
          },
        },
        { upsert: true, new: true }
      );

      // Apply status style
      toStepDoc.statusStyle = toStepDoc.getStatusStyle();
      await toStepDoc.save();

      return {
        success: true,
        programProjectId,
        fromStepId,
        toStepId,
      };
    } catch (error) {
      logger.error(`Error transitioning project step: ${error.message}`);
      throw error;
    }
  }

  /**
   * Process automatic transition from candidature to preselection phase
   * when the candidature phase end date is reached
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Transition result
   */
  async processAutomaticCandidatureTransition(programId) {
    try {
      logger.info(
        `Processing automatic candidature transition for program ${programId}`
      );

      // 1. Get program
      const Program = require("../models/Program");
      const program = await Program.findById(programId);

      if (!program) {
        return { success: false, message: "Program not found" };
      }

      // 2. Find the "Identification of the Beneficiaries" phase
      const identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      if (!identificationPhase) {
        logger.warn(`Identification phase not found for program ${programId}`);
        return { success: false, message: "Identification phase not found" };
      }

      // 3. Find the candidature step within this phase
      const candidatureStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /candidature|application/i },
      });

      if (!candidatureStep) {
        logger.warn(`Candidature step not found for program ${programId}`);
        return { success: false, message: "Candidature step not found" };
      }

      // 4. Find the ProgramStep for candidature to check the end date
      const candidatureProgramStep = await ProgramStep.findOne({
        programId,
        step: candidatureStep._id,
      });

      if (!candidatureProgramStep) {
        logger.warn(
          `Candidature program step not found for program ${programId}`
        );
        return {
          success: false,
          message: "Candidature program step not found",
        };
      }

      // 5. Check if candidature phase has ended
      const now = new Date();
      if (candidatureProgramStep.endDate > now) {
        logger.info(
          `Candidature phase not yet ended for program ${programId}. Ends at: ${candidatureProgramStep.endDate}`
        );
        return {
          success: false,
          message: "Candidature phase not yet ended",
          endDate: candidatureProgramStep.endDate,
        };
      }

      // 6. Update program status to IN_PROGRESS
      if (program.status !== "In progress") {
        program.status = "In progress";
        await program.save();
        logger.info(`Program ${programId} status updated to IN_PROGRESS`);
      }

      // 7. Find all ProgramProjects for this program
      const programProjects = await ProgramProject.find({ programId });

      // 8. Update all candidature steps to completed
      const updateResults = await Promise.allSettled(
        programProjects.map(async (programProject) => {
          // Mark candidature step as completed
          await ProgramProjectStep.findOneAndUpdate(
            {
              programProjectId: programProject._id,
              stepId: candidatureStep._id,
            },
            {
              $set: {
                status: "completed",
                completedAt: new Date(),
              },
            },
            { upsert: true, new: true }
          );

          return {
            programProjectId: programProject._id,
            success: true,
          };
        })
      );

      const successCount = updateResults.filter(
        (r) => r.status === "fulfilled"
      ).length;

      logger.info(
        `Candidature phase transition completed for program ${programId}: ${successCount}/${programProjects.length} projects updated`
      );

      return {
        success: true,
        message: `Candidature phase ended, program status updated to IN_PROGRESS, ${successCount} projects transitioned`,
        data: {
          programId,
          programName: program.name,
          projectsUpdated: successCount,
          totalProjects: programProjects.length,
          programStatus: program.status,
        },
      };
    } catch (error) {
      logger.error(
        `Error in processAutomaticCandidatureTransition: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get current step for a program project
   * @param {String} programProjectId - ProgramProject ID
   * @returns {Promise<Object>} Current step information
   */
  async getCurrentStepForProject(programProjectId) {
    try {
      // Find the most recent non-completed or in-progress step
      const currentStepDoc = await ProgramProjectStep.findOne({
        programProjectId,
        status: { $in: ["pending_action", "pending_review", "in_progress"] },
      })
        .populate("stepId")
        .sort({ createdAt: 1 }); // Get the earliest started step

      if (!currentStepDoc) {
        // If no active step, find the last completed step
        const lastCompletedStep = await ProgramProjectStep.findOne({
          programProjectId,
          status: "completed",
        })
          .populate("stepId")
          .sort({ completedAt: -1 });

        return {
          currentStep: null,
          lastCompletedStep: lastCompletedStep
            ? lastCompletedStep.stepId
            : null,
        };
      }

      return {
        currentStep: currentStepDoc.stepId,
        currentStepDoc,
      };
    } catch (error) {
      logger.error(`Error getting current step: ${error.message}`);
      throw error;
    }
  }

  /**
   * Process automatic step transitions for all program projects
   * This handles ALL phases and steps based on ProgramStep dates
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Transition results
   */
  async processAutomaticStepTransitions(programId) {
    try {
      logger.info(
        `Processing automatic step transitions for program ${programId}`
      );

      // 1. Get all ProgramSteps for this program with their dates
      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({ startDate: 1 });

      if (!programSteps || programSteps.length === 0) {
        return {
          success: false,
          message: "No program steps configured",
        };
      }

      // 2. Get all ProgramProjects for this program
      const programProjects = await ProgramProject.find({ programId });

      if (!programProjects || programProjects.length === 0) {
        return {
          success: false,
          message: "No projects in this program",
        };
      }

      const now = new Date();
      let transitionCount = 0;
      const transitionResults = [];

      // 3. For each program project, check if we need to transition
      for (const programProject of programProjects) {
        try {
          // Get current step for this project
          const { currentStep } = await this.getCurrentStepForProject(
            programProject._id
          );

          // If no current step, start with the first step
          if (!currentStep && programSteps.length > 0) {
            const firstProgramStep = programSteps[0];

            // Check if first step should already be active
            if (firstProgramStep.startDate <= now) {
              await ProgramProjectStep.findOneAndUpdate(
                {
                  programProjectId: programProject._id,
                  stepId: firstProgramStep.step._id,
                },
                {
                  $set: {
                    status: "pending_action",
                    startedAt: new Date(),
                  },
                },
                { upsert: true, new: true }
              );

              transitionCount++;
              transitionResults.push({
                projectId: programProject.projectId,
                action: "started_first_step",
                step: firstProgramStep.step.name,
              });
            }
            continue;
          }

          if (!currentStep) continue;

          // Find the ProgramStep for the current step
          const currentProgramStep = programSteps.find(
            (ps) =>
              ps.step && ps.step._id.toString() === currentStep._id.toString()
          );

          if (!currentProgramStep) continue;

          // Check if current step end date has passed
          if (currentProgramStep.endDate > now) {
            // Current step not yet ended
            continue;
          }

          // Current step has ended, transition to next step
          const currentStepIndex = programSteps.findIndex(
            (ps) =>
              ps.step && ps.step._id.toString() === currentStep._id.toString()
          );

          if (currentStepIndex < programSteps.length - 1) {
            const nextProgramStep = programSteps[currentStepIndex + 1];

            // Transition to next step
            await this.transitionProjectStep(
              programProject._id,
              currentStep._id,
              nextProgramStep.step._id
            );

            transitionCount++;
            transitionResults.push({
              projectId: programProject.projectId,
              action: "transitioned",
              fromStep: currentStep.name,
              toStep: nextProgramStep.step.name,
            });

            logger.info(
              `Transitioned project ${programProject.projectId} from ${currentStep.name} to ${nextProgramStep.step.name}`
            );
          } else {
            // This is the last step, mark program as completed
            await ProgramProjectStep.findOneAndUpdate(
              {
                programProjectId: programProject._id,
                stepId: currentStep._id,
              },
              {
                $set: {
                  status: "completed",
                  completedAt: new Date(),
                },
              }
            );

            transitionCount++;
            transitionResults.push({
              projectId: programProject.projectId,
              action: "completed_program",
              lastStep: currentStep.name,
            });

            logger.info(
              `Program completed for project ${programProject.projectId}`
            );
          }
        } catch (error) {
          logger.error(
            `Error processing project ${programProject._id}: ${error.message}`
          );
          transitionResults.push({
            projectId: programProject.projectId,
            error: error.message,
          });
        }
      }

      return {
        success: true,
        message: `Processed ${transitionCount} automatic step transitions`,
        data: {
          programId,
          totalProjects: programProjects.length,
          transitionsExecuted: transitionCount,
          details: transitionResults,
        },
      };
    } catch (error) {
      logger.error(
        `Error in processAutomaticStepTransitions: ${error.message}`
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
      const { ProgramStatus } = require("../utils/enum");

      // Get programs that are OPEN or IN_PROGRESS
      const programs = await Program.find({
        status: { $in: [ProgramStatus.OPEN, "In progress"] },
        archived: { $ne: true },
      });

      logger.info(`Found ${programs.length} programs to process`);

      // 2. Process each program using the new generic step transition method
      const transitionResults = await Promise.allSettled(
        programs.map(async (program) => {
          try {
            const result = await this.processAutomaticStepTransitions(
              program._id
            );
            return {
              programId: program._id,
              programName: program.name,
              transitionType: "automatic_step_transition",
              ...result,
            };
          } catch (error) {
            logger.error(
              `Error processing automatic transitions for program ${program._id}: ${error.message}`
            );
            return {
              programId: program._id,
              programName: program.name,
              transitionType: "automatic_step_transition",
              success: false,
              error: error.message,
            };
          }
        })
      );

      const allResults = transitionResults.map((r) =>
        r.status === "fulfilled" ? r.value : r.reason
      );

      const successfulTransitions = allResults.filter(
        (r) => r.success === true
      ).length;

      const totalTransitionsExecuted = allResults.reduce((sum, result) => {
        if (result.data && result.data.transitionsExecuted) {
          return sum + result.data.transitionsExecuted;
        }
        return sum;
      }, 0);

      logger.info(
        `Completed automatic transitions for ${programs.length} programs: ${successfulTransitions} programs processed, ${totalTransitionsExecuted} total step transitions executed`
      );

      return allResults;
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

      // Import required models
      const User = require("../models/User");
      const UserOrganisation = require("../models/UserOrganisation");
      const CorporateProject = require("../models/CorporateProject");
      const Project = require("../models/Project");
      const ProgramProject = require("../models/ProgramProject");

      // Import the participant service to use getParticipantsEligibility
      const ParticipantService = require("./ParticipantService");

      // 1. Use getParticipantsEligibility to get all participants
      const eligibilityData =
        await ParticipantService.getParticipantsEligibility(
          programId,
          { page: 1, limit: 1000 } // Get all participants
        );

      if (!eligibilityData || !eligibilityData.participants) {
        throw new PreselectedCandidatesNotFoundError(programId);
      }

      // 2. Filter participants with "approved" status (these are the preselected ones)
      const approvedParticipants = eligibilityData.participants.filter(
        (participant) => participant.status === "approved"
      );

      // 3. Check if any approved candidates were found
      if (approvedParticipants.length === 0) {
        throw new PreselectedCandidatesNotFoundError(programId);
      }

      // 4. Optimize by batch querying all emails at once
      const participantEmails = approvedParticipants.map((p) => p.email);

      // Batch query: Get all users by emails
      const users = await User.find({
        email: { $in: participantEmails },
      }).lean();

      // Create email -> user mapping
      const emailToUserMap = new Map();
      users.forEach((user) => {
        emailToUserMap.set(user.email, user);
      });

      // Batch query: Get all UserOrganisations for found users
      const userIds = users.map((u) => u._id);
      const userOrganisations = await UserOrganisation.find({
        user_id: { $in: userIds },
      }).lean();

      // Create user_id -> userOrganisation mapping
      const userIdToUserOrgMap = new Map();
      userOrganisations.forEach((userOrg) => {
        userIdToUserOrgMap.set(userOrg.user_id.toString(), userOrg);
      });

      // Batch query: Get all CorporateProjects for found userOrganisations
      const userOrgIds = userOrganisations.map((uo) => uo._id);
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: userOrgIds },
      }).lean();

      // Create userOrganisationId -> corporateProjects mapping
      const userOrgIdToCorporateProjectsMap = new Map();
      corporateProjects.forEach((cp) => {
        if (cp.userOrganisationId && cp.userOrganisationId.length > 0) {
          cp.userOrganisationId.forEach((uoId) => {
            const uoIdStr = uoId.toString();
            if (!userOrgIdToCorporateProjectsMap.has(uoIdStr)) {
              userOrgIdToCorporateProjectsMap.set(uoIdStr, []);
            }
            userOrgIdToCorporateProjectsMap.get(uoIdStr).push(cp);
          });
        }
      });

      // Batch query: Get all projects from corporateProjects
      const projectIds = [];
      corporateProjects.forEach((cp) => {
        if (cp.projectId && cp.projectId.length > 0) {
          projectIds.push(...cp.projectId);
        }
      });

      const projects = await Project.find({
        _id: { $in: projectIds },
      }).lean();

      // Create projectId -> project mapping
      const projectIdToProjectMap = new Map();
      projects.forEach((project) => {
        projectIdToProjectMap.set(project._id.toString(), project);
      });

      // Batch query: Get all program-project relationships
      const programProjects = await ProgramProject.find({
        programId,
        projectId: { $in: projectIds },
      }).lean();

      // Create projectId -> programProject mapping
      const projectIdToProgramProjectMap = new Map();
      programProjects.forEach((pp) => {
        if (pp.projectId) {
          if (Array.isArray(pp.projectId)) {
            pp.projectId.forEach((pId) => {
              projectIdToProgramProjectMap.set(pId.toString(), pp);
            });
          } else {
            projectIdToProgramProjectMap.set(pp.projectId.toString(), pp);
          }
        }
      });

      // 5. Enrich each participant with project and index information
      const enrichedParticipants = approvedParticipants.map((participant) => {
        try {
          // Step 1: Get user from the map
          const user = emailToUserMap.get(participant.email);

          if (!user) {
            logger.warn(`No user found for email: ${participant.email}`);
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 2: Get userOrganisation from the map
          const userOrg = userIdToUserOrgMap.get(user._id.toString());

          if (!userOrg) {
            logger.warn(`No userOrganisation found for user: ${user._id}`);
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 3: Get corporateProjects from the map
          const userCorporateProjects =
            userOrgIdToCorporateProjectsMap.get(userOrg._id.toString()) || [];

          if (userCorporateProjects.length === 0) {
            logger.warn(
              `No corporate projects found for userOrganisation: ${userOrg._id}`
            );
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 4: Find program-project relationship for this program
          let programProject = null;
          let selectedProject = null;

          for (const corpProject of userCorporateProjects) {
            if (corpProject.projectId && corpProject.projectId.length > 0) {
              for (const pId of corpProject.projectId) {
                const project = projectIdToProjectMap.get(pId.toString());
                const pp = projectIdToProgramProjectMap.get(pId.toString());

                if (pp && project) {
                  programProject = pp;
                  selectedProject = project;
                  break;
                }
              }
              if (programProject) break;
            }
          }

          if (!programProject || !selectedProject) {
            logger.warn(
              `No program-project relationship found for userOrganisation: ${userOrg._id} and program: ${programId}`
            );
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 5: Extract index information from the program-project
          const projectIndices = {
            initialIndex: programProject.initialIndex
              ? {
                  examId: programProject.initialIndex.examId,
                  score: programProject.initialIndex.score,
                }
              : null,
            auditedIndex: programProject.auditedIndex
              ? {
                  examId: programProject.auditedIndex.examId,
                  score: programProject.auditedIndex.score,
                }
              : null,
            lastIndex: programProject.lastIndex
              ? {
                  examId: programProject.lastIndex.examId,
                  score: programProject.lastIndex.score,
                }
              : null,
          };

          return {
            ...participant,
            project: {
              id: selectedProject._id,
              title: selectedProject.title,
              description: selectedProject.description,
              financingNeeds: selectedProject.financingNeeds,
              userOrganisation: {
                id: userOrg._id,
                function: userOrg.function,
                role: userOrg.role,
              },
            },
            projectIndices,
          };
        } catch (error) {
          logger.error(
            `Error enriching participant ${participant.email}: ${error.message}`
          );
          return {
            ...participant,
            project: null,
            projectIndices: null,
          };
        }
      });

      // 6. Get additional statistics
      const totalParticipants = eligibilityData.pagination.totalParticipants;
      const rejectedParticipants = eligibilityData.participants.filter(
        (p) => p.status === "rejected"
      ).length;

      const readyForSelectionCount = enrichedParticipants.filter(
        (p) => p.readyForSelection === true
      ).length;

      // 7. Group by selection readiness
      const readyForSelection = enrichedParticipants.filter(
        (p) => p.readyForSelection === true
      );
      const notReadyForSelection = enrichedParticipants.filter(
        (p) => p.readyForSelection !== true
      );

      logger.info(
        `Found ${enrichedParticipants.length} approved participants (preselected candidates) for program ${programId}`
      );

      return {
        success: true,
        data: {
          programId,
          programInfo: eligibilityData.program || null,
          statistics: {
            totalParticipants,
            approvedParticipants: enrichedParticipants.length,
            rejectedParticipants,
            preselectedParticipants: enrichedParticipants.length, // Same as approved
            readyForSelectionCount,
            preselectionRate:
              totalParticipants > 0
                ? (
                    (enrichedParticipants.length / totalParticipants) *
                    100
                  ).toFixed(2)
                : 0,
          },
          candidates: {
            all: enrichedParticipants,
            readyForSelection,
            notReadyForSelection,
          },
          eligibilityStats: eligibilityData.eligibilityStats,
        },
      };
    } catch (error) {
      logger.error(`Error fetching preselected candidates: ${error.message}`);

      if (error instanceof PreselectedCandidatesNotFoundError) {
        throw error;
      }

      throw new PreselectionFetchError(programId, error);
    }
  }

  /**
   * Fix inconsistent step statuses based on program status and dates
   * This ensures that step statuses align with program status and current date
   *
   * Rules:
   * - If program is "Open" and within candidature period → candidature step should be "pending_action"
   * - If program is "In progress" and candidature end date passed → candidature step should be "completed"
   * - All past steps should be marked as "completed"
   * - Current step (based on date) should be "pending_action"
   *
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Fix result
   */
  async fixStepStatusInconsistencies(programId) {
    try {
      logger.info(
        `Fixing step status inconsistencies for program ${programId}`
      );

      // 1. Get program
      const Program = require("../models/Program");
      const program = await Program.findById(programId);

      if (!program) {
        return { success: false, message: "Program not found" };
      }

      // 2. Get all program steps
      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({ startDate: 1 });

      if (!programSteps || programSteps.length === 0) {
        return {
          success: false,
          message: "No program steps found",
        };
      }

      const now = new Date();
      const fixes = [];

      // 3. Analyze and fix each step
      for (const programStep of programSteps) {
        const stepStartDate = new Date(programStep.startDate);
        const stepEndDate = new Date(programStep.endDate);
        const currentStatus = programStep.statut;
        let expectedStatus = currentStatus;
        let reason = "";

        // Determine expected status based on dates and program status
        if (now < stepStartDate) {
          // Step hasn't started yet
          // BUT: Don't regress "in progress" to "pending" - this protects bulk import workflow
          // The bulk import may have manually advanced a step before its scheduled date
          if (currentStatus !== "in progress" && currentStatus !== "completed") {
            expectedStatus = "pending";
            reason = "Step start date is in the future";
          }
        } else if (now >= stepStartDate && now <= stepEndDate) {
          // Step is currently active
          if (program.status === "Open" || program.status === "In progress") {
            expectedStatus = "in progress";
            reason =
              "Step is within active period and program is open/in progress";
          }
        } else if (now > stepEndDate) {
          // Step has ended
          if (
            program.status === "In progress" ||
            program.status === "Closed" ||
            program.status === "Finished"
          ) {
            expectedStatus = "completed";
            reason =
              "Step end date has passed and program is in progress/closed/finished";
          }
        }

        // Fix if status doesn't match expected
        // Additional protection: Never regress "in progress" to "pending" (bulk import protection)
        const isRegression = currentStatus === "in progress" && expectedStatus === "pending";
        if (currentStatus !== expectedStatus && !isRegression) {
          // Use findByIdAndUpdate to ensure the update is persisted
          await ProgramStep.findByIdAndUpdate(
            programStep._id,
            { statut: expectedStatus }, // ✅ Use 'statut' (French field name)
            { new: true }
          );

          fixes.push({
            stepId: programStep._id,
            stepName: programStep.step?.name || "Unknown",
            previousStatus: currentStatus,
            newStatus: expectedStatus,
            reason,
            startDate: stepStartDate,
            endDate: stepEndDate,
          });

          logger.info(
            `Fixed step ${programStep.step?.name}: ${currentStatus} → ${expectedStatus}`
          );
        }
      }

      // 4. Special handling: Update program status if needed
      // If all candidature steps are completed and program is still "Open", transition to "In progress"
      const candidatureSteps = programSteps.filter((ps) =>
        ps.step?.name?.match(/candidature|application/i)
      );

      if (
        program.status === "Open" &&
        candidatureSteps.length > 0 &&
        candidatureSteps.every((cs) => new Date(cs.endDate) < now)
      ) {
        // Use findByIdAndUpdate to ensure the update is persisted
        await Program.findByIdAndUpdate(
          programId,
          { status: "In progress" },
          { new: true }
        );

        fixes.push({
          type: "program_status",
          previousStatus: "Open",
          newStatus: "In progress",
          reason: "All candidature steps have ended",
        });

        logger.info(`Updated program status: Open → In progress`);
      }

      return {
        success: true,
        message: `Fixed ${fixes.length} status inconsistencies`,
        data: {
          programId,
          programStatus: program.status,
          totalSteps: programSteps.length,
          fixesApplied: fixes.length,
          fixes,
        },
      };
    } catch (error) {
      logger.error(
        `Error fixing step status inconsistencies: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Fix step status inconsistencies for ALL active programs
   * This will scan all programs with status "Open" or "In progress" and fix any inconsistencies
   * @returns {Promise<Object>} Bulk fix result with summary
   */
  async fixAllProgramsInconsistencies() {
    try {
      logger.info("Starting bulk fix for all programs with inconsistencies");

      const Program = require("../models/Program");
      const { ProgramStatus } = require("../utils/enum");

      // 1. Get all active programs (Open or In progress)
      const programs = await Program.find({
        status: { $in: [ProgramStatus.OPEN, "In progress"] },
        archived: { $ne: true },
      }).select("_id name status");

      if (!programs || programs.length === 0) {
        return {
          success: false,
          message: "No active programs found",
        };
      }

      logger.info(`Found ${programs.length} active programs to check`);

      // 2. Process each program
      const results = await Promise.allSettled(
        programs.map(async (program) => {
          try {
            const fixResult = await this.fixStepStatusInconsistencies(
              program._id.toString()
            );

            return {
              programId: program._id,
              programName: program.name,
              programStatus: program.status,
              success: fixResult.success,
              fixesApplied: fixResult.data?.fixesApplied || 0,
              fixes: fixResult.data?.fixes || [],
              message: fixResult.message,
            };
          } catch (error) {
            logger.error(
              `Error fixing program ${program._id}: ${error.message}`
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

      // 3. Compile statistics
      const allResults = results.map((r) =>
        r.status === "fulfilled" ? r.value : r.reason
      );

      const successfulPrograms = allResults.filter((r) => r.success === true);
      const failedPrograms = allResults.filter((r) => r.success === false);
      const programsWithFixes = successfulPrograms.filter(
        (r) => r.fixesApplied > 0
      );
      const totalFixesApplied = successfulPrograms.reduce(
        (sum, r) => sum + (r.fixesApplied || 0),
        0
      );

      logger.info(
        `Bulk fix completed: ${successfulPrograms.length}/${programs.length} programs processed, ${totalFixesApplied} total fixes applied`
      );

      return {
        success: true,
        message: `Fixed inconsistencies in ${programsWithFixes.length} programs out of ${programs.length} active programs`,
        data: {
          summary: {
            totalProgramsScanned: programs.length,
            successfullyProcessed: successfulPrograms.length,
            failed: failedPrograms.length,
            programsWithInconsistencies: programsWithFixes.length,
            programsAlreadyConsistent:
              successfulPrograms.length - programsWithFixes.length,
            totalFixesApplied,
          },
          programsWithFixes: programsWithFixes.map((p) => ({
            programId: p.programId,
            programName: p.programName,
            programStatus: p.programStatus,
            fixesApplied: p.fixesApplied,
          })),
          failedPrograms: failedPrograms.map((p) => ({
            programId: p.programId,
            programName: p.programName,
            error: p.error || "Unknown error",
          })),
          detailedResults: allResults,
        },
      };
    } catch (error) {
      logger.error(`Error in bulk fix for all programs: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check step status inconsistencies for ALL active programs
   * This will scan all programs and report inconsistencies without fixing them
   * @returns {Promise<Object>} Bulk check result with summary
   */
  async checkAllProgramsConsistency() {
    try {
      logger.info("Starting bulk consistency check for all programs");

      const Program = require("../models/Program");
      const { ProgramStatus } = require("../utils/enum");

      // 1. Get all active programs
      const programs = await Program.find({
        status: { $in: [ProgramStatus.OPEN, "In progress"] },
        archived: { $ne: true },
      }).select("_id name status");

      if (!programs || programs.length === 0) {
        return {
          success: false,
          message: "No active programs found",
        };
      }

      logger.info(`Found ${programs.length} active programs to check`);

      // 2. Check each program
      const results = await Promise.allSettled(
        programs.map(async (program) => {
          try {
            const checkResult = await this.checkStepStatusConsistency(
              program._id.toString()
            );

            return {
              programId: program._id,
              programName: program.name,
              programStatus: program.status,
              success: checkResult.success,
              inconsistenciesFound: checkResult.data?.inconsistenciesFound || 0,
              requiresFix: checkResult.data?.requiresFix || false,
              inconsistencies: checkResult.data?.inconsistencies || [],
            };
          } catch (error) {
            logger.error(
              `Error checking program ${program._id}: ${error.message}`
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

      // 3. Compile statistics
      const allResults = results.map((r) =>
        r.status === "fulfilled" ? r.value : r.reason
      );

      const successfulChecks = allResults.filter((r) => r.success === true);
      const programsWithInconsistencies = successfulChecks.filter(
        (r) => r.requiresFix === true
      );
      const totalInconsistencies = successfulChecks.reduce(
        (sum, r) => sum + (r.inconsistenciesFound || 0),
        0
      );

      logger.info(
        `Bulk check completed: ${successfulChecks.length}/${programs.length} programs checked, ${totalInconsistencies} total inconsistencies found`
      );

      return {
        success: true,
        message: `Found inconsistencies in ${programsWithInconsistencies.length} programs out of ${programs.length} active programs`,
        data: {
          summary: {
            totalProgramsChecked: programs.length,
            programsWithInconsistencies: programsWithInconsistencies.length,
            programsConsistent:
              successfulChecks.length - programsWithInconsistencies.length,
            totalInconsistenciesFound: totalInconsistencies,
            requiresAction: programsWithInconsistencies.length > 0,
          },
          programsWithIssues: programsWithInconsistencies.map((p) => ({
            programId: p.programId,
            programName: p.programName,
            programStatus: p.programStatus,
            inconsistenciesFound: p.inconsistenciesFound,
            inconsistencies: p.inconsistencies,
          })),
          consistentPrograms: successfulChecks
            .filter((r) => r.requiresFix === false)
            .map((p) => ({
              programId: p.programId,
              programName: p.programName,
              programStatus: p.programStatus,
            })),
          detailedResults: allResults,
        },
      };
    } catch (error) {
      logger.error(`Error in bulk consistency check: ${error.message}`);
      throw error;
    }
  }

  /**
   * Check and report step status inconsistencies without fixing them
   * Useful for auditing before making changes
   * @param {String} programId - Program ID
   * @returns {Promise<Object>} Inconsistency report
   */
  async checkStepStatusConsistency(programId) {
    try {
      logger.info(`Checking step status consistency for program ${programId}`);

      const Program = require("../models/Program");
      const program = await Program.findById(programId);

      if (!program) {
        return { success: false, message: "Program not found" };
      }

      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({ startDate: 1 });

      if (!programSteps || programSteps.length === 0) {
        return {
          success: false,
          message: "No program steps found",
        };
      }

      const now = new Date();
      const inconsistencies = [];

      for (const programStep of programSteps) {
        const stepStartDate = new Date(programStep.startDate);
        const stepEndDate = new Date(programStep.endDate);
        const currentStatus = programStep.statut;

        // Check for inconsistencies
        if (
          now > stepEndDate &&
          (program.status === "In progress" ||
            program.status === "Closed" ||
            program.status === "Finished") &&
          currentStatus !== "completed"
        ) {
          inconsistencies.push({
            stepId: programStep._id,
            stepName: programStep.step?.name || "Unknown",
            currentStatus,
            expectedStatus: "completed",
            issue: "Step end date has passed but status is not completed",
            endDate: stepEndDate,
          });
        }

        if (
          now >= stepStartDate &&
          now <= stepEndDate &&
          program.status === "Open" &&
          currentStatus === "pending"
        ) {
          inconsistencies.push({
            stepId: programStep._id,
            stepName: programStep.step?.name || "Unknown",
            currentStatus,
            expectedStatus: "pending_action",
            issue: "Step is within active period but status is still pending",
            startDate: stepStartDate,
            endDate: stepEndDate,
          });
        }
      }

      return {
        success: true,
        data: {
          programId,
          programStatus: program.status,
          totalSteps: programSteps.length,
          inconsistenciesFound: inconsistencies.length,
          inconsistencies,
          requiresFix: inconsistencies.length > 0,
        },
      };
    } catch (error) {
      logger.error(`Error checking step status consistency: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new PhaseTransitionService();
