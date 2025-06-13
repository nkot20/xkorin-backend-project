const express = require("express");
const router = express.Router();
const programStatusController = require("../../controllers/programStatus.controller");
const asyncHandler = require("../../middlewares/asyncHandler");

/**
 * @route GET /api/admin/program-status/update
 * @desc Update manually the statuses of all programs
 * @access Private/Admin
 */
router.get(
  "/update",
  asyncHandler(programStatusController.updateAllProgramStatuses)
);

/**
 * @route GET /api/admin/program-status/check/:programId
 * @desc Check the status of a specific program
 * @access Private/Admin
 */
router.get(
  "/check/:programId",
  asyncHandler(programStatusController.checkProgramStatus)
);

/**
 * @route POST /api/admin/program-status/open/:programId
 * @desc Open a specific program manually
 * @access Private/Admin
 */
router.post(
  "/open/:programId",
  asyncHandler(programStatusController.openProgram)
);

/**
 * @route POST /api/admin/program-status/close/:programId
 * @desc Close a specific program manually
 * @access Private/Admin
 */
router.post(
  "/close/:programId",
  asyncHandler(programStatusController.closeProgram)
);

/**
 * @route GET /api/admin/program-status/job-status
 * @desc Get the status of the automatic job
 * @access Private/Admin
 */
router.get("/job-status", asyncHandler(programStatusController.getJobStatus));

/**
 * @route POST /api/admin/program-status/job/start
 * @desc Start the automatic job (development mode)
 * @access Private/Admin
 */
router.post("/job/start", asyncHandler(programStatusController.startJob));

/**
 * @route POST /api/admin/program-status/job/stop
 * @desc Stop the automatic job
 * @access Private/Admin
 */
router.post("/job/stop", asyncHandler(programStatusController.stopJob));

/**
 * @route POST /api/admin/program-status/job/run-now
 * @desc Execute immediately the job (for test)
 * @access Private/Admin
 */
router.post("/job/run-now", asyncHandler(programStatusController.runJobNow));

module.exports = router;
