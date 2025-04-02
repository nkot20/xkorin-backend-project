const Joi = require("joi");
const express = require("express");
const examService = require("../../../services/ExamService");
const ImprintRepository = require("../../../repositories/ImprintRepository");
const router = express.Router();
const logger = require("../../../logger");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const examController = require("../../../controllers/exam.controller");

const examCreateSchema = Joi.object({
  usagerId: Joi.string().optional(),
  projectId: Joi.string().optional(),
});

/**
 * @route POST /create
 * @desc Create a new exam
 * @access Public
 * @param {Object} body - Exam data including institutionId, usagerId, aim, and amount
 */
router.post(
  "/create",
  validateSchema(examCreateSchema),
  asyncHandler(examController.createExam)
);

/**
 * @route GET /:usagerId
 * @desc Get all exams for a specific person
 * @access Public
 */
router.get(
  "/:usagerId/usager",
  asyncHandler(examController.getExamsByUsagerId)
);

/**
 * @route GET /details/:examId
 * @desc Get details of an exam by ID
 * @access Public
 */
router.get("/details/:examId", asyncHandler(examController.getExamDetailsById));

/**
 * @route GET /all/exams
 * @desc Get all exams
 * @access Public
 */
router.get("/all/exams", asyncHandler(examController.getAllExams));

/**
 * @route GET /all/:institutionId
 * @desc Get all exams related to an institution
 * @access Public
 */
router.get(
  "/all/:institutionId",
  asyncHandler(examController.getExamsByInstitution)
);

router.get(
  "/usagers/:usagerId/exams/count",
  asyncHandler(examController.getExamCountByUsagerId)
);

router.get(
  "/usagers/:usagerId/programs/:programId/confidence-index",
  asyncHandler(examController.getConfidenceIndexByUsagerAndProgram)
);

/**
 * @route GET /programs/:programId/users/cci
 * @desc Get CCI for all users in a specific program
 * @access Public
 */
router.get(
  "/programs/:programId/users/confidence-index",
  asyncHandler(examController.getAllUsersCCIForProgram)
);

router.get("/countAll", asyncHandler(examController.getTotalExam));

router.get(
  "/audit-percentage",
  asyncHandler(examController.getAuditPercentage)
);

router.get(
  "/audit-percentage/:usagerId",
  asyncHandler(examController.getAuditPercentageByUsager)
);

/**
 * @route GET /project-stats/:usagerId
 * @desc Get project statistics for a specific user and global statistics
 * @access Public
 * @returns {Object} Object containing:
 *  - user: {totalProjects, statusDistribution} for the specific user
 *  - global: {totalProjects, statusDistribution} for all projects
 * Each statusDistribution contains count and percentage for each status (completed, in_progress, audited)
 */
router.get(
  "/project-stats/:usagerId",
  asyncHandler(examController.getProjectStatistics)
);

router.get(
  "/global-monthly-min-cci",
  asyncHandler(examController.getGlobalMonthlyMinCCIForLast12Months)
);

router.get(
  "/global-monthly-max-cci",
  asyncHandler(examController.getGlobalMonthlyMaxCCIForLast12Months)
);

router.get(
  "/global-monthly-avg-cci",
  asyncHandler(examController.getGlobalMonthlyAvgCCIForLast12Months)
);

router.get(
  "/user-monthly-cci/:usagerId",
  asyncHandler(examController.getUserMonthlyCCIForLast12Months)
);

/**
 * @route GET /usagers/:usagerId/categories
 * @desc Get all exams with their categories for a specific user
 * @access Public
 */
router.get(
  "/usagers/:usagerId/categories",
  asyncHandler(examController.getExamsWithCategories)
);

/**
 * @route GET /usagers/:usagerId/program-projects
 * @desc Get all exams with their program-project relationships for a specific user
 * @access Public
 */
router.get(
  "/usagers/:usagerId/program-projects",
  asyncHandler(examController.getExamsProgramProjects)
);

module.exports = router;
