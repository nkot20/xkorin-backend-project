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
          status: "in progress",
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
        preselectedStepStatus.status = "in progress";
      } else {
        identificationPhaseStatus.steps.push({
          stepId: preselectedStep._id,
          status: "in progress",
        });
      }

      // 8. Update phase status to in progress
      identificationPhaseStatus.status = "in progress";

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

      // 4. Find the phase status for the identification phase
      let identificationPhaseStatus = programProject.phases_status.find(
        (phase) =>
          phase.phaseId._id.toString() === identificationPhase._id.toString()
      );

      if (!identificationPhaseStatus) {
        logger.warn(
          `No identification phase status found for project ${projectId} - project may not be in preselection phase`
        );
        return {
          success: false,
          message: "Project not in preselection phase",
        };
      }

      // 5. Find step statuses
      let preselectedStepStatus = identificationPhaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === preselectedStep._id.toString() ||
          step.stepId.toString() === preselectedStep._id.toString()
      );

      let selectedStepStatus = identificationPhaseStatus.steps.find(
        (step) =>
          step.stepId._id?.toString() === selectedStep._id.toString() ||
          step.stepId.toString() === selectedStep._id.toString()
      );

      // 6. Mark preselected step as completed (project is now preselected)
      if (preselectedStepStatus) {
        preselectedStepStatus.status = "completed";
      } else {
        identificationPhaseStatus.steps.push({
          stepId: preselectedStep._id,
          status: "completed",
        });
      }

      // 7. Mark selected step as in progress (project ready for selection)
      if (selectedStepStatus) {
        selectedStepStatus.status = "in progress";
      } else {
        identificationPhaseStatus.steps.push({
          stepId: selectedStep._id,
          status: "in progress",
        });
      }

      // 8. Phase remains in progress
      identificationPhaseStatus.status = "in progress";

      // 9. Save changes
      await programProject.save();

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
        "phases_status.status": "in progress",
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
        toStepStatus.status = "in progress";
      } else {
        phaseStatus.steps.push({
          stepId: toStepId,
          status: "in progress",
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
          if (step.status === "in progress") {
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
            status: "in progress",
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

      // Import required models
      const User = require("../models/User");
      const Usager = require("../models/Usager");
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

      // Batch query: Get all usagers for found users
      const userIds = users.map((u) => u._id);
      const usagers = await Usager.find({
        user_id: { $in: userIds },
      }).lean();

      // Create user_id -> usager mapping
      const userIdToUsagerMap = new Map();
      usagers.forEach((usager) => {
        // Handle both single user_id and array of user_ids
        if (Array.isArray(usager.user_id)) {
          usager.user_id.forEach((userId) => {
            userIdToUsagerMap.set(userId.toString(), usager);
          });
        } else {
          userIdToUsagerMap.set(usager.user_id.toString(), usager);
        }
      });

      // Batch query: Get all projects for found usagers
      const usagerIds = usagers.map((u) => u._id);
      const projects = await Project.find({
        usagerId: { $in: usagerIds },
      }).lean();

      // Create usagerId -> projects mapping
      const usagerIdToProjectsMap = new Map();
      projects.forEach((project) => {
        const usagerId = project.usagerId.toString();
        if (!usagerIdToProjectsMap.has(usagerId)) {
          usagerIdToProjectsMap.set(usagerId, []);
        }
        usagerIdToProjectsMap.get(usagerId).push(project);
      });

      // Batch query: Get all program-project relationships
      const projectIds = projects.map((p) => p._id);
      const programProjects = await ProgramProject.find({
        programId,
        projectId: { $in: projectIds },
      })
        .populate("projectId", "title description financingNeeds")
        .lean();

      // Create projectId -> programProject mapping
      const projectIdToProgramProjectMap = new Map();
      programProjects.forEach((pp) => {
        projectIdToProgramProjectMap.set(pp.projectId._id.toString(), pp);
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

          // Step 2: Get usager from the map
          const usager = userIdToUsagerMap.get(user._id.toString());

          if (!usager) {
            logger.warn(`No usager found for user: ${user._id}`);
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 3: Get projects from the map
          const userProjects =
            usagerIdToProjectsMap.get(usager._id.toString()) || [];

          if (userProjects.length === 0) {
            logger.warn(`No projects found for usager: ${usager._id}`);
            return {
              ...participant,
              project: null,
              projectIndices: null,
            };
          }

          // Step 4: Find program-project relationship for this program
          let programProject = null;
          let selectedProject = null;

          for (const project of userProjects) {
            const pp = projectIdToProgramProjectMap.get(project._id.toString());
            if (pp) {
              programProject = pp;
              selectedProject = project;
              break;
            }
          }

          if (!programProject) {
            logger.warn(
              `No program-project relationships found for usager: ${usager._id} and program: ${programId}`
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
            phases_status: programProject.phases_status || [],
          };

          return {
            ...participant,
            project: {
              id: selectedProject._id,
              title: selectedProject.title,
              description: selectedProject.description,
              financingNeeds: selectedProject.financingNeeds,
              usager: {
                id: usager._id,
                function: usager.function,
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
}

module.exports = new PhaseTransitionService();
