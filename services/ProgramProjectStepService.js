const ProgramProjectStep = require("../models/ProgramProjectStep");
const Action = require("../models/Action");
const Step = require("../models/Step");
const Phase = require("../models/Phase");
const ProgramProject = require("../models/ProgramProject");
const logger = require("../logger");

class ProgramProjectStepService {
  /**
   * Initialize steps for a program project
   * @param {string} programProjectId - ID of the program project
   * @param {string} programId - ID of the program
   */
  async initializeStepsForProject(programProjectId, programId) {
    try {
      logger.info(
        `Initializing steps for program project ${programProjectId} in program ${programId}`
      );

      // Get all ProgramStep records for this program directly
      const ProgramStep = require("../models/ProgramStep");
      
      // Ensure Step model is loaded before populate
      require("../models/Step");
      
      const programSteps = await ProgramStep.find({ programId })
        .populate("step")
        .sort({
          startDate: 1, // Sort by start date to maintain proper order
        });

      if (programSteps.length === 0) {
        logger.warn(`No ProgramStep records found for program ${programId}`);
        return [];
      }

      logger.info(
        `Found ${programSteps.length} ProgramStep records for program ${programId}`
      );

      // Create ProgramProjectStep documents for each ProgramStep
      const stepPromises = programSteps.map(async (programStep, index) => {
        const existingStep = await ProgramProjectStep.findOne({
          programProjectId,
          stepId: programStep.step._id,
        });

        if (!existingStep) {
          const programProjectStep = new ProgramProjectStep({
            programProjectId,
            stepId: programStep.step._id,
            status: index === 0 ? "pending_action" : "locked", // First step is active
            metadata: {
              programStepId: programStep._id,
              startDate: programStep.startDate,
              endDate: programStep.endDate,
              durationInDays: programStep.durationInDays,
            },
          });

          // Set initial actions based on step type
          await this.setActionsForStep(programProjectStep, programStep.step);

          return programProjectStep.save();
        } else {
          logger.info(
            `ProgramProjectStep already exists for step ${programStep.step._id}`
          );
          return existingStep;
        }
      });

      const createdSteps = await Promise.all(stepPromises);
      logger.info(
        `Initialized ${createdSteps.length} steps for program project ${programProjectId}`
      );

      return createdSteps;
    } catch (error) {
      logger.error(
        `Error initializing steps for program project: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update step status based on action type
   * @param {string} programProjectId - ID of the program project
   * @param {string} actionType - Type of action performed
   * @param {object} actionData - Additional data from the action
   */
  async updateStepStatus(programProjectId, actionType, actionData = {}) {
    try {
      let stepUpdates = [];

      switch (actionType) {
        case "CANDIDATURE_SUBMITTED":
          stepUpdates = await this.handleCandidatureSubmitted(
            programProjectId,
            actionData
          );
          break;

        case "EVALUATION_COMPLETED":
          stepUpdates = await this.handleEvaluationCompleted(
            programProjectId,
            actionData
          );
          break;

        case "RESOURCES_SUBMITTED":
          stepUpdates = await this.handleResourcesSubmitted(
            programProjectId,
            actionData
          );
          break;

        case "ADMIN_APPROVAL":
          stepUpdates = await this.handleAdminApproval(
            programProjectId,
            actionData
          );
          break;

        case "ADMIN_REJECTION":
          stepUpdates = await this.handleAdminRejection(
            programProjectId,
            actionData
          );
          break;

        default:
          logger.warn(`Unknown action type: ${actionType}`);
          return [];
      }

      logger.info(
        `Updated ${stepUpdates.length} steps for program project ${programProjectId} after ${actionType}`
      );
      return stepUpdates;
    } catch (error) {
      logger.error(`Error updating step status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle candidature submission
   */
  async handleCandidatureSubmitted(programProjectId, actionData) {
    // Find the application step and mark it as pending review
    const applicationStep = await this.findStepByName(
      programProjectId,
      "Application"
    );

    if (applicationStep) {
      applicationStep.updateStatus("pending_review", {
        submittedAt: new Date(),
        candidatureData: actionData,
      });

      // Update actions to view submission
      await this.setViewSubmissionActions(applicationStep);
      await applicationStep.save();

      return [applicationStep];
    }

    return [];
  }

  /**
   * Handle evaluation completion (indice calculation)
   */
  async handleEvaluationCompleted(programProjectId, actionData) {
    // Find the pre-selection step and mark it as completed
    const preselectionStep = await this.findStepByName(
      programProjectId,
      "Pre-selection"
    );

    if (preselectionStep) {
      preselectionStep.updateStatus("completed", {
        evaluationCompletedAt: new Date(),
        confidenceIndex: actionData.globalIndex,
        category: actionData.category,
        examId: actionData.examId,
      });

      // Update actions to view results
      await this.setViewResultsActions(preselectionStep, actionData);
      await preselectionStep.save();

      // Unlock next step (Selection)
      const selectionStep = await this.findStepByName(
        programProjectId,
        "Selection"
      );
      if (selectionStep && selectionStep.status === "locked") {
        selectionStep.updateStatus("pending_action");
        await this.setResourcesSubmissionActions(selectionStep);
        await selectionStep.save();

        return [preselectionStep, selectionStep];
      }

      return [preselectionStep];
    }

    return [];
  }

  /**
   * Handle resources submission
   */
  async handleResourcesSubmitted(programProjectId, actionData) {
    // Find the selection step and mark it as pending review
    const selectionStep = await this.findStepByName(
      programProjectId,
      "Selection"
    );

    if (selectionStep) {
      selectionStep.updateStatus("pending_review", {
        resourcesSubmittedAt: new Date(),
        resourcesData: actionData,
      });

      // Update actions to view submitted needs
      await this.setViewNeedsActions(selectionStep, actionData);
      await selectionStep.save();

      return [selectionStep];
    }

    return [];
  }

  /**
   * Handle admin approval
   */
  async handleAdminApproval(programProjectId, actionData) {
    const { stepName, juryDate } = actionData;
    const step = await this.findStepByName(programProjectId, stepName);

    if (step) {
      step.updateStatus("completed", {
        approvedAt: new Date(),
        approvedBy: actionData.adminId,
        juryDate: juryDate,
      });

      await this.setCompletedActions(step);
      await step.save();

      // Unlock next step if applicable
      const nextStep = await this.getNextStep(programProjectId, step.stepId);
      if (nextStep && nextStep.status === "locked") {
        nextStep.updateStatus("pending_action");
        await this.setActionsForStep(
          nextStep,
          await Step.findById(nextStep.stepId)
        );
        await nextStep.save();

        return [step, nextStep];
      }

      return [step];
    }

    return [];
  }

  /**
   * Handle admin rejection
   */
  async handleAdminRejection(programProjectId, actionData) {
    const { stepName, reason } = actionData;
    const step = await this.findStepByName(programProjectId, stepName);

    if (step) {
      step.updateStatus("rejected", {
        rejectedAt: new Date(),
        rejectedBy: actionData.adminId,
        rejectionReason: reason,
      });

      step.rejectionReason = reason;
      await this.setRejectedActions(step);
      await step.save();

      return [step];
    }

    return [];
  }

  /**
   * Get project steps with their current status and actions
   */
  async getProjectSteps(programProjectId) {
    try {
      const steps = await ProgramProjectStep.find({ programProjectId })
        .populate("stepId")
        .populate("actions")
        .sort({ "stepId.order": 1 });

      return steps.map((step) => ({
        stepId: step.stepId._id,
        stepName: step.stepId.name,
        stepOrder: step.stepId.order,
        status: step.status,
        statusStyle: step.getStatusStyle(),
        actions: step.actions,
        metadata: step.metadata,
        completedAt: step.completedAt,
        rejectedAt: step.rejectedAt,
        rejectionReason: step.rejectionReason,
      }));
    } catch (error) {
      logger.error(`Error getting project steps: ${error.message}`);
      throw error;
    }
  }

  // Helper methods

  async findStepByName(programProjectId, stepName) {
    return await ProgramProjectStep.findOne({ programProjectId }).populate({
      path: "stepId",
      match: { name: stepName },
    });
  }

  async getNextStep(programProjectId, currentStepId) {
    const currentStep = await Step.findById(currentStepId);
    const nextStep = await Step.findOne({
      phaseId: currentStep.phaseId,
      order: currentStep.order + 1,
    });

    if (nextStep) {
      return await ProgramProjectStep.findOne({
        programProjectId,
        stepId: nextStep._id,
      });
    }

    return null;
  }

  async setActionsForStep(programProjectStep, step) {
    const actions = [];

    switch (step.name) {
      case "Application":
        actions.push(
          await this.createAction({
            label: "Fill the form",
            type: "OPEN_APPLICATION_MODAL",
            status: "enabled",
            actionState: "Please submit your form.",
          })
        );
        break;

      case "Pre-selection":
        actions.push(
          await this.createAction({
            label: "Start the evaluation",
            type: "GOTO_EVALUATION_FORM",
            status: "enabled",
            actionState: "An evaluation is required.",
            params: { projectId: programProjectStep.programProjectId },
          })
        );
        break;

      case "Selection":
        actions.push(
          await this.createAction({
            label: "Submit my needs",
            type: "GOTO_NEEDS_FORM",
            status: "enabled",
            actionState: "Submit your needs before the jury.",
            params: { programProjectId: programProjectStep.programProjectId },
          })
        );
        break;
    }

    programProjectStep.actions = actions.map((action) => action._id);
    return actions;
  }

  async setViewSubmissionActions(programProjectStep) {
    const action = await this.createAction({
      label: "View my candidature",
      type: "OPEN_VIEW_SUBMISSION_MODAL",
      status: "enabled",
      actionState: "Your candidature has been validated.",
    });

    programProjectStep.actions = [action._id];
  }

  async setViewResultsActions(programProjectStep, actionData) {
    const action = await this.createAction({
      label: "View my confidence index",
      type: "GOTO_EVALUATION_RESULTS",
      status: "enabled",
      actionState: `Evaluation completed. Index: ${Math.round(
        actionData.globalIndex
      )}.`,
      params: {
        projectId: programProjectStep.programProjectId,
        examId: actionData.examId,
      },
    });

    programProjectStep.actions = [action._id];
  }

  async setResourcesSubmissionActions(programProjectStep) {
    const action = await this.createAction({
      label: "Submit my needs",
      type: "GOTO_NEEDS_FORM",
      status: "enabled",
      actionState: "Submit your needs before the jury.",
      params: { programProjectId: programProjectStep.programProjectId },
    });

    programProjectStep.actions = [action._id];
  }

  async setViewNeedsActions(programProjectStep, actionData) {
    const action = await this.createAction({
      label: "View my submitted needs",
      type: "GOTO_VIEW_NEEDS",
      status: "enabled",
      actionState: actionData.juryDate
        ? `Date of passage: ${actionData.juryDate}.`
        : "Waiting for jury programming.",
      params: { programProjectId: programProjectStep.programProjectId },
    });

    programProjectStep.actions = [action._id];
  }

  async setCompletedActions(programProjectStep) {
    programProjectStep.actions = []; // No actions when completed
  }

  async setRejectedActions(programProjectStep) {
    programProjectStep.actions = []; // No actions when rejected
  }

  async createAction(actionData) {
    const action = new Action(actionData);
    return await action.save();
  }
}

module.exports = new ProgramProjectStepService();
