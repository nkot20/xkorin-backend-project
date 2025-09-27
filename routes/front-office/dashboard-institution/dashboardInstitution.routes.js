const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const DashboardInstitutionController = require("../../../controllers/dashboardInstitution.controller");
const logger = require("../../../logger");

/**
 * @route GET /api/front-office/dashboard-institution/stats/:userOrganisationId
 * @desc Get dashboard statistics for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/stats/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getDashboardStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/programs/:userOrganisationId
 * @desc Get detailed programs list for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/programs/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getProgramsList(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/gender-distribution/:userOrganisationId
 * @desc Get gender distribution for programs of an institution
 * @query programId - Optional specific program ID filter
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/gender-distribution/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getGenderDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/program-status-distribution/:userOrganisationId
 * @desc Get program status distribution for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/programs/status-comparison/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getProgramStatusDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/resources-comparison/:userOrganisationId
 * @desc Get resources comparison between institution and all Xkorin programs
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resources-comparison/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getResourcesComparison(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/overview/:userOrganisationId
 * @desc Get dashboard overview with program completion score, participants count, and programs count
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/overview/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getDashboardOverview(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/leave-no-one-behind/:userOrganisationId
 * @desc Get participants who were not accepted during different phases for "Leave no one behind" analysis
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/leave-no-one-behind/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getLeaveNoOneBehindAnalysis(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/average-imprint-score/:userOrganisationId
 * @desc Get average imprint score for all programs of an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/average-imprint-score/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getAverageImprintScore(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/average-index/:userOrganisationId
 * @desc Get average global index and category for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/average-index/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getAverageInstitutionIndex(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/geographic-distribution/:userOrganisationId
 * @desc Get geographic distribution of programs for an institution with filters
 * @query filter - Geographic filter type: 'country', 'city', 'continent', 'region'
 * @query value - Optional filter value to search for specific location
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/geographic-distribution/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getGeographicDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/imprint-scores-distribution/:userOrganisationId
 * @desc Get imprint scores distribution comparing institution vs Xkorin average
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/imprint-scores-distribution/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getImprintScoresDistribution(req, res);
  })
);
    
/**
 * @route GET /api/front-office/dashboard-institution/resources-requests-analysis/:userOrganisationId
 * @desc Get analysis of approved vs rejected resource requests for institution vs Xkorin
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resources-requests-analysis/:userOrganisationId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getResourcesRequestsAnalysis(req, res);
  })
);

module.exports = router;
