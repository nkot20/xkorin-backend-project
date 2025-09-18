const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const DashboardInstitutionController = require("../../../controllers/dashboardInstitution.controller");
const logger = require("../../../logger");

/**
 * @route GET /api/front-office/dashboard-institution/stats/:institutionId
 * @desc Get dashboard statistics for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/stats/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getDashboardStats(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/programs/:institutionId
 * @desc Get detailed programs list for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/programs/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getProgramsList(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/gender-distribution/:institutionId
 * @desc Get gender distribution for programs of an institution
 * @query programId - Optional specific program ID filter
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/gender-distribution/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getGenderDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/program-status-distribution/:institutionId
 * @desc Get program status distribution for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/programs/status-comparison/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getProgramStatusDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/resources-comparison/:institutionId
 * @desc Get resources comparison between institution and all Xkorin programs
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resources-comparison/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getResourcesComparison(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/overview/:institutionId
 * @desc Get dashboard overview with program completion score, participants count, and programs count
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/overview/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getDashboardOverview(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/leave-no-one-behind/:institutionId
 * @desc Get participants who were not accepted during different phases for "Leave no one behind" analysis
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/leave-no-one-behind/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getLeaveNoOneBehindAnalysis(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/average-imprint-score/:institutionId
 * @desc Get average imprint score for all programs of an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/average-imprint-score/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getAverageImprintScore(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/average-index/:institutionId
 * @desc Get average global index and category for an institution
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/average-index/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getAverageInstitutionIndex(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/geographic-distribution/:institutionId
 * @desc Get geographic distribution of programs for an institution with filters
 * @query filter - Geographic filter type: 'country', 'city', 'continent', 'region'
 * @query value - Optional filter value to search for specific location
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/geographic-distribution/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getGeographicDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/imprint-scores-distribution/:institutionId
 * @desc Get imprint scores distribution comparing institution vs Xkorin average
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/imprint-scores-distribution/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getImprintScoresDistribution(req, res);
  })
);

/**
 * @route GET /api/front-office/dashboard-institution/resources-requests-analysis/:institutionId
 * @desc Get analysis of approved vs rejected resource requests for institution vs Xkorin
 * @access Public (you might want to add authentication middleware)
 */
router.get(
  "/resources-requests-analysis/:institutionId",
  asyncHandler(async (req, res) => {
    await DashboardInstitutionController.getResourcesRequestsAnalysis(req, res);
  })
);

module.exports = router;
