const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const DashboardUsagerController = require("../../../controllers/dashboardUsager.controller");
const logger = require("../../../logger");

/**
 * @route GET /api/front-office/dashboard-usager/stats/:userOrganisationId
 * @desc Get dashboard statistics for a user organization
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/stats/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getDashboardStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/projects/:userOrganisationId
 * @desc Get detailed projects for a user organization
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/projects/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserProjectsDetailed(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/applications/:userOrganisationId
 * @desc Get detailed applications for a user organization
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/applications/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserApplicationsDetailed(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/eligible-programs/:userOrganisationId
 * @desc Get eligible open programs for a user organization
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/eligible-programs/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserEligibleOpenPrograms(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/applied-programs/:userOrganisationId
 * @desc Get programs that user organization has applied to (candidated)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/applied-programs/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserAppliedPrograms(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/projects-per-phase/:userOrganisationId
 * @desc Get projects per phase statistics for a user organization (for chart display)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/projects-per-phase/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getProjectsPerPhaseStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/debug-projects-per-phase/:userOrganisationId
 * @desc Debug projects per phase data for a user organization (development only)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/debug-projects-per-phase/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.debugProjectsPerPhase(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/complete/:userOrganisationId
 * @desc Get complete dashboard data for a user organization (stats + detailed data + eligible programs)
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/complete/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getCompleteDashboard(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/resource-needs/:userOrganisationId
 * @desc Get financial and material resource requests for a user organization
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resource-needs/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getUserResourceNeeds(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-usager/last-confidence-index/:userOrganisationId
 * @desc Get the last inclusive confidence index for a user organization with project and program details
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/last-confidence-index/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardUsagerController.getLastConfidenceIndex(req, res);
  })
);

module.exports = router;