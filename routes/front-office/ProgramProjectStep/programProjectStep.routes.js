const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const programProjectStepController = require("../../../controllers/programProjectStep.controller");

/**
 * @route GET /project-steps/:programProjectId
 * @desc Get all steps for a program project with their current status
 * @access Public
 * @param {string} programProjectId - ID of the program project
 * @returns {Object} List of steps with status and actions
 */
router.get(
  "/project-steps/:programProjectId",
  asyncHandler(programProjectStepController.getProjectSteps)
);

/**
 * @route GET /dashboard/:programProjectId
 * @desc Get project dashboard with steps and overall progress
 * @access Public
 * @param {string} programProjectId - ID of the program project
 * @returns {Object} Dashboard data with progress and current step
 */
router.get(
  "/dashboard/:programProjectId",
  asyncHandler(programProjectStepController.getProjectDashboard)
);

/**
 * @route POST /initialize
 * @desc Initialize steps for a program project
 * @access Private
 * @body {string} programProjectId - ID of the program project
 * @body {string} programId - ID of the program
 * @returns {Object} Created steps
 */
router.post(
  "/initialize",
  asyncHandler(programProjectStepController.initializeProjectSteps)
);

/**
 * @route PUT /update-status/:programProjectId
 * @desc Update step status manually (for admin actions)
 * @access Private
 * @param {string} programProjectId - ID of the program project
 * @body {string} actionType - Type of action to perform
 * @body {Object} actionData - Additional data for the action
 * @returns {Object} Updated steps
 */
router.put(
  "/update-status/:programProjectId",
  asyncHandler(programProjectStepController.updateStepStatus)
);

/**
 * @route PUT /approve/:programProjectId
 * @desc Admin action: Approve a step
 * @access Private (Admin only)
 * @param {string} programProjectId - ID of the program project
 * @body {string} stepName - Name of the step to approve
 * @body {string} juryDate - Date of jury (optional)
 * @body {string} adminId - ID of the admin (optional, taken from req.user)
 * @returns {Object} Updated steps
 */
router.put(
  "/approve/:programProjectId",
  asyncHandler(programProjectStepController.approveStep)
);

/**
 * @route PUT /reject/:programProjectId
 * @desc Admin action: Reject a step
 * @access Private (Admin only)
 * @param {string} programProjectId - ID of the program project
 * @body {string} stepName - Name of the step to reject
 * @body {string} reason - Reason for rejection
 * @body {string} adminId - ID of the admin (optional, taken from req.user)
 * @returns {Object} Updated steps
 */
router.put(
  "/reject/:programProjectId",
  asyncHandler(programProjectStepController.rejectStep)
);

module.exports = router;
