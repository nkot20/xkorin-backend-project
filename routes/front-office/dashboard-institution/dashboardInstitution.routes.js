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
  "/program-status-distribution/:institutionId",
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

module.exports = router;