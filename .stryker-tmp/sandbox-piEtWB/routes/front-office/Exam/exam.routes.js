// @ts-nocheck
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
  aim: Joi.string().required(),
  amount: Joi.number().optional(),
  programId: Joi.string().optional(),
});

/**
 * @route POST /create
 * @desc Create a new exam
 * @access Public
 * @param {Object} body - Exam data including institutionId, usagerId, aim, and amount
 */
router.post(
  "/create",
  validateSchema(examCreateSchema), // Middleware de validation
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
//done
router.get(
  "/usagers/:usagerId/exams/count",
  asyncHandler(examController.getExamCountByUsagerId)
);

//done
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

module.exports = router;
