const express = require("express");
const router = express.Router();
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const programStatsController = require("../../../controllers/ProgramStatsController");

const programStatsSchema = Joi.object({
  programId: Joi.string().required(),
});

router.get(
  "/stats/:programId",
  asyncHandler(programStatsController.getProgramStatistics)
);

router.get(
  "/demographics/:programId",
  asyncHandler(programStatsController.getProgramDemographics)
);

router.get(
  "/gender-distribution/:programId",
  asyncHandler(programStatsController.getProgramGenderDistribution)
);

router.get(
  "/activity-sector-distribution/:programId",
  asyncHandler(programStatsController.getProgramActivitySectorDistribution)
);

router.get(
  "/resources/:programId",
  asyncHandler(programStatsController.getProgramResourceStatistics)
);

router.get(
  "/global-score/:programId",
  asyncHandler(programStatsController.getProgramGlobalScore)
);

router.get(
  "/imprint-scores-distribution/:programId",
  validateSchema(programStatsSchema, "params"),
  asyncHandler(programStatsController.getImprintScoresDistribution)
);

router.get(
  "/organization-distribution/:programId",
  validateSchema(programStatsSchema, "params"),
  asyncHandler(programStatsController.getProgramOrganizationDistribution)
);

module.exports = router;
