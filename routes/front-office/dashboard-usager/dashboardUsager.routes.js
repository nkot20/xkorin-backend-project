const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const DashboardUsagerController = require("../../../controllers/dashboardUsager.controller");
const logger = require("../../../logger");

/**
 * @route GET /api/front-office/dashboard-usager/stats/:usagerId
 * @desc Get dashboard statistics for a user
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/stats/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getDashboardStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/projects/:usagerId
 * @desc Get detailed projects for a user
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/projects/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserProjectsDetailed(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/applications/:usagerId
 * @desc Get detailed applications for a user
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/applications/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserApplicationsDetailed(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/eligible-programs/:usagerId
 * @desc Get eligible open programs for a user
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/eligible-programs/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserEligibleOpenPrograms(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/applied-programs/:usagerId
 * @desc Get programs that user has applied to (candidated)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/applied-programs/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserAppliedPrograms(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/projects-per-phase/:usagerId
 * @desc Get projects per phase statistics for a user (for chart display)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/projects-per-phase/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getProjectsPerPhaseStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/debug-projects-per-phase/:usagerId
 * @desc Debug projects per phase data for a user (development only)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/debug-projects-per-phase/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.debugProjectsPerPhase(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/complete/:usagerId
 * @desc Get complete dashboard data for a user (stats + detailed data + eligible programs)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/complete/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getCompleteDashboard(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/resource-needs/:usagerId
 * @desc Get financial and material resource requests for a user
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resource-needs/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserResourceNeeds(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/last-confidence-index/:usagerId
 * @desc Get the last inclusive confidence index for a user with project and program details
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/last-confidence-index/:usagerId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getLastConfidenceIndex(req, res);
  })
);

module.exports = router;