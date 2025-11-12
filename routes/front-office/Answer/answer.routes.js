const Joi = require('joi');
const express = require('express');
const answerService = require('../../../services/AnswerService');
const router = express.Router();
const logger = require('../../../logger');
const authMiddleware = require('../../../middlewares/authenticate.middleware');
const validateSchema = require('../../../middlewares/validationSchema');
const asyncHandler = require('../../../middlewares/asyncHandler');
const answerController = require('../../../controllers/answer.controller');

const questionOptionSchema = Joi.object({
  questionId: Joi.string().required(),
  optionId: Joi.string().required(),
  examId: Joi.string().required(),
  lastImprintQuestion: Joi.boolean().default(false),
});

const schemaAnswer = Joi.array().items(questionOptionSchema);

/**
 * @route POST /create
 * @desc Create answers for questions
 * @access Public
 * @param {Array} body - Array of answer objects containing questionId, optionId, and examId
 */
router.post(
  "/create",
  authMiddleware.authenticate,
  validateSchema(schemaAnswer),
  asyncHandler(answerController.Create)
);

/**
 * @route POST /create-single-answer
 * @desc Create answers for questions
 * @access Public
 * @param {Array} body - Array of answer objects containing questionId, optionId, and examId
 */
router.post(
  "/create-single-answer",
  authMiddleware.authenticate,
  validateSchema(questionOptionSchema),
  asyncHandler(answerController.CreateSingleAnswer)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/answer/debug-exam-completion/{examId}:
 *   get:
 *     summary: Debug exam completion status
 *     description: |
 *       Detailed debugging endpoint that shows the complete evaluation structure and status for an exam.
 *       Shows all imprints, variables, questions, answers, and identifies which questions are missing.
 *       Also indicates whether the profilId filter is applied (only for well-being imprint).
 *     tags: [Answer Debug]
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the exam to debug
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language for error messages
 *     responses:
 *       200:
 *         description: Detailed exam completion status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 examId:
 *                   type: string
 *                 examStatus:
 *                   type: string
 *                   enum: [todo, in progress, completed]
 *                 profilId:
 *                   type: string
 *                   nullable: true
 *                   description: Profile ID retrieved from the exam's usager
 *                 usagerInfo:
 *                   type: object
 *                   description: Information about the usager associated with the exam
 *                 corporateProjectInfo:
 *                   type: object
 *                   description: Corporate project information
 *                 projectInfo:
 *                   type: object
 *                   description: Project information
 *                 programInfo:
 *                   type: object
 *                   description: Program information
 *                 institutionInfo:
 *                   type: object
 *                   description: Institution information
 *                 subcategoryId:
 *                   type: string
 *                   nullable: true
 *                 imprints:
 *                   type: array
 *                   description: List of imprints with their completion status
 *                   items:
 *                     type: object
 *                     properties:
 *                       imprintId:
 *                         type: string
 *                       imprintName:
 *                         type: string
 *                       imprintSlug:
 *                         type: string
 *                       isWellbeingImprint:
 *                         type: boolean
 *                         description: Whether this is the well-being imprint
 *                       profilFilterApplied:
 *                         type: boolean
 *                         description: Whether profilId filter was applied for this imprint
 *                       totalLeafVariables:
 *                         type: integer
 *                       totalQuestions:
 *                         type: integer
 *                       answeredQuestions:
 *                         type: integer
 *                       isComplete:
 *                         type: boolean
 *                       leafVariables:
 *                         type: array
 *                         description: List of leaf variables with question counts
 *                       missingQuestions:
 *                         type: array
 *                         description: List of unanswered questions with details
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalImprints:
 *                       type: integer
 *                     completeImprints:
 *                       type: integer
 *                     incompleteImprints:
 *                       type: integer
 *                     isExamComplete:
 *                       type: boolean
 *                 config:
 *                   type: object
 *                   description: Configuration used for filtering
 *                   properties:
 *                     WELLBEING_IMPRINT_ID:
 *                       type: string
 *                     profilFilterApplied:
 *                       type: array
 *                       description: List of imprint names where profil filter was applied
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *                 warnings:
 *                   type: array
 *                   items:
 *                     type: string
 *       500:
 *         description: Server error
 */
router.get(
    '/debug-exam-completion/:examId',
    asyncHandler(answerController.DebugExamCompletion)
);

module.exports = router;
