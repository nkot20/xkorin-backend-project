const ProgramProjectStepService = require("../services/ProgramProjectStepService");
const logger = require("../logger");

/**
 * Controller for managing program project steps
 */
class ProgramProjectStepController {
  /**
   * Get all steps for a program project with their current status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectSteps(req, res) {
    try {
      const { programProjectId } = req.params;

      const steps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );

      return res.status(200).json({
        success: true,
        data: {
          programProjectId,
          steps,
        },
      });
    } catch (error) {
      logger.error(`Error getting project steps: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error getting project steps",
        error: error.message,
      });
    }
  }

  /**
   * Initialize steps for a program project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async initializeProjectSteps(req, res) {
    try {
      const { programProjectId, programId } = req.body;

      if (!programProjectId || !programId) {
        return res.status(400).json({
          success: false,
          message: "programProjectId and programId are required",
        });
      }

      const steps = await ProgramProjectStepService.initializeStepsForProject(
        programProjectId,
        programId
      );

      return res.status(201).json({
        success: true,
        message: "Steps initialized successfully",
        data: {
          programProjectId,
          stepsCreated: steps.length,
          steps,
        },
      });
    } catch (error) {
      logger.error(`Error initializing project steps: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error initializing steps",
        error: error.message,
      });
    }
  }

  /**
   * Update step status manually (for admin actions)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateStepStatus(req, res) {
    try {
      const { programProjectId } = req.params;
      const { actionType, actionData } = req.body;

      if (!actionType) {
        return res.status(400).json({
          success: false,
          message: "actionType is required",
        });
      }

      const updatedSteps = await ProgramProjectStepService.updateStepStatus(
        programProjectId,
        actionType,
        actionData || {}
      );

      return res.status(200).json({
        success: true,
        message: "Steps status updated successfully",
        data: {
          programProjectId,
          actionType,
          updatedSteps: updatedSteps.length,
          steps: updatedSteps,
        },
      });
    } catch (error) {
      logger.error(`Error updating step status: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error updating steps status",
        error: error.message,
      });
    }
  }

  /**
   * Get project dashboard with steps and overall progress
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectDashboard(req, res) {
    try {
      const { programProjectId } = req.params;

      const steps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );

      // Calculate overall progress
      const totalSteps = steps.length;
      const completedSteps = steps.filter(
        (step) => step.status === "completed"
      ).length;
      const progressPercentage =
        totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

      // Find current active step
      const currentStep =
        steps.find(
          (step) =>
            step.status === "pending_action" || step.status === "pending_review"
        ) || null;

      return res.status(200).json({
        success: true,
        data: {
          programProjectId,
          progress: {
            totalSteps,
            completedSteps,
            progressPercentage,
            currentStep: currentStep
              ? {
                  stepId: currentStep.stepId,
                  stepName: currentStep.stepName,
                  status: currentStep.status,
                  actions: currentStep.actions,
                }
              : null,
          },
          steps,
        },
      });
    } catch (error) {
      logger.error(`Error getting project dashboard: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error getting project dashboard",
        error: error.message,
      });
    }
  }

  /**
   * Admin action: Approve a step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async approveStep(req, res) {
    try {
      const { programProjectId } = req.params;
      const { stepName, juryDate, adminId } = req.body;

      const updatedSteps = await ProgramProjectStepService.updateStepStatus(
        programProjectId,
        "ADMIN_APPROVAL",
        {
          stepName,
          juryDate,
          adminId: adminId || req.user?.id,
        }
      );

      return res.status(200).json({
        success: true,
        message: "Step approved successfully",
        data: {
          programProjectId,
          approvedStep: stepName,
          updatedSteps,
        },
      });
    } catch (error) {
      logger.error(`Error approving step: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error approving step",
        error: error.message,
      });
    }
  }

  /**
   * Admin action: Reject a step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async rejectStep(req, res) {
    try {
      const { programProjectId } = req.params;
      const { stepName, reason, adminId } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: "The reason for rejection is required",
        });
      }

      const updatedSteps = await ProgramProjectStepService.updateStepStatus(
        programProjectId,
        "ADMIN_REJECTION",
        {
          stepName,
          reason,
          adminId: adminId || req.user?.id,
        }
      );

      return res.status(200).json({
        success: true,
        message: "Step rejected successfully",
        data: {
          programProjectId,
          rejectedStep: stepName,
          reason,
          updatedSteps,
        },
      });
    } catch (error) {
      logger.error(`Error rejecting step: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error rejecting step",
        error: error.message,
      });
    }
  }
}

module.exports = new ProgramProjectStepController();
