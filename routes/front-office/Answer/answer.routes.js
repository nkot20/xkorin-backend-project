const Joi = require("joi");
const express = require("express");
const answerService = require("../../../services/AnswerService");
const router = express.Router();
const logger = require("../../../logger");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const answerController = require("../../../controllers/answer.controller");

const questionOptionSchema = Joi.object({
  questionId: Joi.string().required(),
  optionId: Joi.string().required(),
  examId: Joi.string().required(),
  lastImprintQuestion: Joi.boolean().default(false),
});

const schemaAnswer = Joi.array().items(questionOptionSchema);

/**
 * @swagger
 * /xkorin/api/v1/front-office/answer/create-single-answer:
 *   post:
 *     summary: Create a single answer for an exam question
 *     description: |
 *       Records a user's answer to a specific exam question.
 *       This route allows submitting one answer at a time, with the option
 *       to mark the question as the last question of an imprint.
 *     tags: [Answer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionId
 *               - optionId
 *               - examId
 *             properties:
 *               questionId:
 *                 type: string
 *                 description: The unique identifier of the question
 *                 example: "507f1f77bcf86cd799439011"
 *               optionId:
 *                 type: string
 *                 description: The unique identifier of the selected answer option
 *                 example: "507f1f77bcf86cd799439012"
 *               examId:
 *                 type: string
 *                 description: The unique identifier of the current exam
 *                 example: "507f1f77bcf86cd799439013"
 *               lastImprintQuestion:
 *                 type: boolean
 *                 default: false
 *                 description: Indicates if this is the last question of the current imprint
 *                 example: false
 *           examples:
 *             simple_answer:
 *               summary: Simple answer
 *               value:
 *                 questionId: "507f1f77bcf86cd799439011"
 *                 optionId: "507f1f77bcf86cd799439012"
 *                 examId: "507f1f77bcf86cd799439013"
 *                 lastImprintQuestion: false
 *             last_question:
 *               summary: Last question of an imprint
 *               value:
 *                 questionId: "507f1f77bcf86cd799439011"
 *                 optionId: "507f1f77bcf86cd799439012"
 *                 examId: "507f1f77bcf86cd799439013"
 *                 lastImprintQuestion: true
 *     responses:
 *       200:
 *         description: Answer created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Answer created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     answerId:
 *                       type: string
 *                       description: The identifier of the created answer
 *                     examId:
 *                       type: string
 *                       description: The identifier of the exam
 *                     questionId:
 *                       type: string
 *                       description: The identifier of the question
 *                     optionId:
 *                       type: string
 *                       description: The identifier of the selected option
 *                     examStatus:
 *                       type: string
 *                       enum: [todo, in progress, completed]
 *                       description: The current status of the exam
 *                     imprintCompleted:
 *                       type: boolean
 *                       description: Indicates if the imprint is completed (if lastImprintQuestion=true)
 *       400:
 *         description: Invalid request data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       message:
 *                         type: string
 *             examples:
 *               missing_field:
 *                 summary: Missing required field
 *                 value:
 *                   success: false
 *                   message: "Validation error"
 *                   errors:
 *                     - field: "questionId"
 *                       message: "questionId is required"
 *       404:
 *         description: Resource not found (question, option, or exam)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Question not found"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post(
  "/create-single-answer",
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
  "/debug-exam-completion/:examId",
  asyncHandler(answerController.DebugExamCompletion)
);

module.exports = router;
