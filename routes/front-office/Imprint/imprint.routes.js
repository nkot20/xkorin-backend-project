const Joi = require("joi");
const express = require("express");
const router = express.Router();
const ImprintRepository = require("../../../repositories/ImprintRepository");
const logger = require("../../../logger");
const asyncHandler = require("../../../middlewares/asyncHandler");
const imprintController = require("../../../controllers/imprint.controller");
const imprintCrudController = require("../../../controllers/ImprintCrudController");
/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/variable-questions/{profilId}/{imprintId}:
 *   get:
 *     summary: Get variable questions for an imprint
 *     description: Retrieves the hierarchical structure of variables for an imprint with all their questions. This is used to start a new evaluation.
 *     tags: [Imprint Evaluation]
 *     parameters:
 *       - in: path
 *         name: profilId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the profile (used to filter questions for the well-being imprint only)
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the imprint (e.g., well-being, governance, etc.)
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language for labels and translations
 *     responses:
 *       200:
 *         description: Successfully retrieved the variables and questions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 imprint:
 *                   type: object
 *                   description: The imprint with translated labels
 *                 variables:
 *                   type: array
 *                   description: Root variables with their hierarchical children and questions
 *       404:
 *         description: Imprint not found or no data available
 *       500:
 *         description: Server error
 */
router.get(
  "/variable-questions/:profilId/:imprintId",
  asyncHandler(imprintController.getVariableQuestions)
);

/**
 * @route GET /imprints/list
 * @desc Get imprints list
 * @access Public
 */
router.get(
  "/list",
  asyncHandler(imprintCrudController.getAllImprints.bind(imprintCrudController))
);

/**
 * @route GET /population-imprint
 * @desc Calculate imprint for a population based on the latest exams
 * @access Public
 * @returns {Object} Population imprint data with importance values by variable
 */
router.get(
  "/population-imprint",
  asyncHandler(imprintController.calculatePopulationImprint)
);

/**
 * @route GET /remaining-variables/:profilId/:subcategoryId/:examId
 * @desc Get remaining variables for imprints
 * @access Public
 */
router.get(
  "/remaining-variables/:profilId/:subcategoryId/:examId",
  asyncHandler(imprintController.getRemainingVariables)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/continue-evaluation-full/{imprintId}/{profilId}/{examId}:
 *   get:
 *     summary: Continue evaluation with full structure
 *     description: Retrieves the complete hierarchical structure of variables for an imprint with their questions and evaluation status. Each variable shows if it has been evaluated (all questions answered) and each question shows if it has been answered.
 *     tags: [Imprint Evaluation]
 *     parameters:
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the imprint (e.g., well-being imprint)
 *       - in: path
 *         name: profilId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the profile (used to filter questions specific to that profile)
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the exam being evaluated
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language for labels and translations
 *     responses:
 *       200:
 *         description: Successfully retrieved the evaluation structure
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 imprint:
 *                   type: object
 *                   description: The imprint with translated labels
 *                 variables:
 *                   type: array
 *                   description: Root variables with their hierarchical children
 *                   items:
 *                     type: object
 *                     properties:
 *                       variable:
 *                         type: object
 *                         description: Root variable information
 *                       children:
 *                         type: array
 *                         description: Child variables with questions and evaluation status
 *                         items:
 *                           type: object
 *                           properties:
 *                             _id:
 *                               type: string
 *                             label:
 *                               type: string
 *                             questions:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   _id:
 *                                     type: string
 *                                   label:
 *                                     type: string
 *                                   finished:
 *                                     type: boolean
 *                                     description: Whether this question has been answered
 *                             finished:
 *                               type: boolean
 *                               description: Whether all questions for this variable have been answered
 *       404:
 *         description: Imprint not found
 *       500:
 *         description: Server error
 */
router.get(
  "/continue-evaluation-full/:imprintId/:profilId/:examId",
  asyncHandler(imprintController.continueEvaluationFull)
);

/**
 * @route GET /is-exam-complete/:subcategoryId/:examId
 * @desc Check if an exam is complete
 * @access Public
 */
router.get(
  "/is-exam-complete/:subcategoryId/:examId",
  asyncHandler(imprintController.checkExamComplete)
);

/**
 * @route GET /score/:imprintId/:examId
 * @desc Calculate an imprint score
 * @access Public
 */
router.get(
  "/score/:imprintId/:examId",
  asyncHandler(imprintController.calculateImprintScore)
);

/**
 * @route GET /dashboard/:examId
 * @desc Build a variable tree for a specific exam
 * @access Public
 */
router.get(
  "/dashboard/:examId",
  asyncHandler(imprintController.getDashboardData)
);

/**
 * @route GET /get-certificate-and-dashboard/:examId
 * @desc Get generated files (certificate, dashboard) for an exam
 * @access Public
 */
router.get(
  "/get-certificate-and-dashboard/:examId",
  asyncHandler(imprintController.getCertificateAndDashboard)
);

/**
 * @route GET /cii/:examId
 * @desc Get confidence inclusive index (CCI) for a specific exam
 * @access Public
 */
router.get("/cii/:examId", asyncHandler(imprintController.getConfidenceIndex));

/**
 * @route GET /statistics
 * @desc Get statistics for all exams (min, max, average, etc.)
 * @access Public
 */
router.get("/statistics", asyncHandler(imprintController.getImprintStatistics));

/**
 * @route GET /imprints-values/:examId
 * @desc Get values for each imprint in a specific exam
 * @access Public
 */
router.get(
  "/imprints-values/:examId",
  asyncHandler(imprintController.getImprintsValues)
);

/**
 * @route GET /:institutionId/evolution/:usagerId
 * @desc Get confidence index evolution for all exams of an institution for a given person
 * @access Public
 */
//done
router.get(
  "/:institutionId/evolution/:usagerId",
  asyncHandler(imprintController.getEvolutionForInstitution)
);

/**
 * @route GET /evolution/:usagerId
 * @desc Get confidence index evolution for a person across all their exams
 * @access Public
 */
//done
router.get(
  "/evolution/:usagerId",
  asyncHandler(imprintController.getEvolutionForUsager)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/population-imprint/{imprintId}/{examId}:
 *   get:
 *     summary: Calculate population-based imprint index for a specific exam
 *     description: |
 *       Calculates the imprint index for a specific exam using population-based importance weights.
 *       This endpoint computes the index for a single imprint by analyzing the exam's answers
 *       and applying weighting based on population-wide importance of questions and options.
 *
 *       The calculation uses:
 *       - Population-based importance dictionary for questions
 *       - Weighted scoring based on answer options marked as important
 *       - Aggregation of all variables within the specified imprint
 *     tags: [Imprint Evaluation]
 *     parameters:
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the imprint to calculate (e.g., well-being, governance, etc.)
 *         example: "663a05d5c986d59858066ea9"
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the exam being evaluated
 *         example: "68dd1ed28cbdc2ba4bda3218"
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language code for localized responses and error messages
 *     responses:
 *       200:
 *         description: Successfully calculated the population-based imprint index
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   description: Indicates if the calculation was successful
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: The calculated imprint index data
 *                   properties:
 *                     imprintId:
 *                       type: string
 *                       description: ID of the evaluated imprint
 *                       example: "663a05d5c986d59858066ea9"
 *                     examId:
 *                       type: string
 *                       description: ID of the evaluated exam
 *                       example: "68dd1ed28cbdc2ba4bda3218"
 *                     imprintValue:
 *                       type: number
 *                       description: The calculated index value (typically 0-1000)
 *                       example: 850
 *                     imprintLabel:
 *                       type: string
 *                       description: Localized label of the imprint
 *                       example: "Well-being"
 *                     variables:
 *                       type: array
 *                       description: Detailed breakdown by variable
 *                       items:
 *                         type: object
 *                         properties:
 *                           variableId:
 *                             type: string
 *                             description: Variable identifier
 *                           variableLabel:
 *                             type: string
 *                             description: Localized variable label
 *                           variableValue:
 *                             type: number
 *                             description: Calculated value for this variable
 *             example:
 *               success: true
 *               data:
 *                 imprintId: "663a05d5c986d59858066ea9"
 *                 examId: "68dd1ed28cbdc2ba4bda3218"
 *                 imprintValue: 850
 *                 imprintLabel: "Well-being"
 *                 variables: []
 *       400:
 *         description: Invalid request parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "INVALID_PARAMETERS"
 *               message: "Invalid imprint ID or exam ID provided"
 *       404:
 *         description: Imprint or exam not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "IMPRINT_NOT_FOUND"
 *               message: "The specified imprint or exam was not found"
 *       500:
 *         description: Internal server error during calculation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "IMPRINT_CALCULATION_FAILED"
 *               message: "An error occurred while calculating the imprint index"
 */
router.get(
  "/population-imprint/:imprintId/:examId",
  asyncHandler(imprintController.calculatePopulationImprintForExam)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/global-population-index/{examId}:
 *   get:
 *     summary: Calculate global population index for all imprints
 *     description: |
 *       Calculates the comprehensive population-based index for all imprints associated with a specific exam.
 *       This endpoint provides a complete evaluation across all dimensions (well-being, governance, etc.)
 *       using population-wide importance weights to compute each imprint's index.
 *
 *       The calculation process:
 *       - Retrieves all imprints associated with the exam
 *       - For each imprint, applies population-based importance weighting
 *       - Aggregates question importance and important option selections
 *       - Returns a comprehensive index for each imprint dimension
 *
 *       This is typically used for:
 *       - Global dashboard views
 *       - Comprehensive exam evaluations
 *       - Multi-dimensional analysis
 *       - Population-level comparisons
 *     tags: [Imprint Evaluation]
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the exam to evaluate
 *         example: "68dd1ed28cbdc2ba4bda3218"
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language code for localized responses and error messages
 *     responses:
 *       200:
 *         description: Successfully calculated global population indices for all imprints
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 examId:
 *                   type: string
 *                   description: ID of the evaluated exam
 *                   example: "68dd1ed28cbdc2ba4bda3218"
 *                 globalIndex:
 *                   type: number
 *                   description: Overall index across all imprints (weighted average)
 *                   example: 825
 *                 imprints:
 *                   type: array
 *                   description: Detailed indices for each imprint
 *                   items:
 *                     type: object
 *                     properties:
 *                       imprintId:
 *                         type: string
 *                         description: Unique identifier of the imprint
 *                         example: "663a05d5c986d59858066ea9"
 *                       imprintLabel:
 *                         type: string
 *                         description: Localized label of the imprint
 *                         example: "Well-being"
 *                       imprintCode:
 *                         type: string
 *                         description: Code identifier for the imprint
 *                         example: "well-being"
 *                       imprintValue:
 *                         type: number
 *                         description: Calculated index value for this imprint (0-1000)
 *                         example: 850
 *                       weight:
 *                         type: number
 *                         description: Weight of this imprint in the global index calculation
 *                         example: 0.25
 *                       variableCount:
 *                         type: integer
 *                         description: Number of variables evaluated in this imprint
 *                         example: 12
 *                       completionRate:
 *                         type: number
 *                         description: Percentage of questions answered (0-100)
 *                         example: 95.5
 *                 calculatedAt:
 *                   type: string
 *                   format: date-time
 *                   description: Timestamp when the calculation was performed
 *                   example: "2024-11-27T10:30:00.000Z"
 *                 populationSize:
 *                   type: integer
 *                   description: Number of exams used in population importance calculation
 *                   example: 1547
 *             example:
 *               examId: "68dd1ed28cbdc2ba4bda3218"
 *               globalIndex: 825
 *               imprints:
 *                 - imprintId: "663a05d5c986d59858066ea9"
 *                   imprintLabel: "Well-being"
 *                   imprintCode: "well-being"
 *                   imprintValue: 850
 *                   weight: 0.25
 *                   variableCount: 12
 *                   completionRate: 95.5
 *                 - imprintId: "663a05d5c986d59858066eaa"
 *                   imprintLabel: "Governance"
 *                   imprintCode: "governance"
 *                   imprintValue: 800
 *                   weight: 0.25
 *                   variableCount: 10
 *                   completionRate: 100
 *               calculatedAt: "2024-11-27T10:30:00.000Z"
 *               populationSize: 1547
 *       400:
 *         description: Invalid exam ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "INVALID_EXAM_ID"
 *               message: "The provided exam ID is not valid"
 *       404:
 *         description: Exam not found or no imprints associated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "EXAM_NOT_FOUND"
 *               message: "The specified exam was not found"
 *       500:
 *         description: Internal server error during calculation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   description: Error code
 *                 message:
 *                   type: string
 *                   description: Localized error message
 *             example:
 *               code: "IMPRINT_CALCULATION_FAILED"
 *               message: "An error occurred while calculating the global population index"
 */
router.get(
  "/global-population-index/:examId",
  asyncHandler(imprintController.calculateGlobalPopulationIndex)
);

/**
 * @route GET /program-population-index/:examId/:programId
 * @desc Calculate the index for a specific program with the provided programId
 * @access Public
 * @param {string} examId - ID of the exam to evaluate
 * @param {string} programId - ID of the program to consider
 * @returns {Object} Calculated indices for all imprints
 */
router.get(
  "/program-population-index/:examId/:programId",
  asyncHandler(imprintController.calculateProgramPopulationIndex)
);

/**
 * @route GET /program-population-index/:examId
 * @desc Calculate the index for the program associated with the exam (detected automatically)
 * @access Public
 * @param {string} examId - ID of the exam to evaluate
 * @returns {Object} Calculated indices for all imprints
 */
router.get(
  "/program-population-index/:examId",
  asyncHandler(imprintController.calculateProgramPopulationIndex)
);

/**
 * @route GET /audited-program-population-index/:examId/:programId
 * @desc Calculate the index for the audited exams in a specific program
 * @access Public
 * @param {string} examId - ID of the exam to evaluate
 * @param {string} programId - ID of the program to consider
 * @returns {Object} Calculated indices for all imprints
 */
router.get(
  "/audited-program-population-index/:examId/:programId",
  asyncHandler(imprintController.calculateAuditedProgramPopulationIndex)
);

/**
 * @route GET /certificate-imprint/:examId/:imprintId
 * @desc Generate certificate for a specific imprint
 * @access Public
 * @param {string} examId - ID for exam
 * @param {string} imprintId - ID for imprint
 * @returns {Object} Path to the generated certificate
 */
router.get(
  "/certificate-imprint/:examId/:imprintId",
  asyncHandler(imprintController.generateImprintCertificate)
);

/**
 * @route GET /certificate-imprint-from-program/:examId/:imprintId
 * @desc Generate certificate from program
 * @access Public
 * @param {string} examId - ID for exam
 * @param {string} imprintId - ID for imprint
 * @returns {Object} Path to the generated certificate
 */
router.get(
  "/certificate-imprint-from-program/:examId/:imprintId",
  asyncHandler(imprintController.generateImprintCertificateFromProgram)
);

/**
 * @route GET /single-imprint-program-index/:examId/:imprintId/:programId
 * @desc Calculate program population index for a single specific imprint
 * @access Public
 * @param {string} examId - ID of the exam to evaluate
 * @param {string} imprintId - ID of the specific imprint to calculate
 * @param {string} programId - ID of the program
 * @returns {Object} Calculated index for the specific imprint
 */
router.get(
  "/single-imprint-program-score/:examId/:imprintId/:programId",
  asyncHandler(
    imprintController.calculateProgramPopulationIndexForSingleImprint
  )
);

/**
 * @route GET /imprint-program-score/:examId/:imprintId/:programId
 * @desc Get the score of a specific imprint for an exam in a program (from Imprint_Exam)
 * @description Retrieves the score from the Imprint_Exam collection.
 *              🚀 SMART CALCULATION: If scores don't exist yet and the exam is in a program context,
 *              automatically calculates and saves all imprint scores before returning the requested one.
 *              This eliminates the need to manually call /global-population-index first.
 *
 *              Handles both group exams (parentExamId = null) and individual exams (parentExamId ≠ null).
 *              Returns the same structure as single-imprint-program-score route.
 * @access Public
 * @param {string} examId - ID of the exam (can be group or individual exam)
 * @param {string} imprintId - ID of the imprint
 * @param {string} programId - ID of the program (optional, can be auto-detected)
 * @returns {Object} Imprint score information with the same structure as calculateProgramPopulationIndexForSingleImprint
 * @example
 * GET /imprint-program-score/685e5c37b45fcd9ecf44ddaa/663a05d5c986d59858066ea9/683d8bc27aebaa53fce72df2
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "examId": "685e5c37b45fcd9ecf44ddaa",
 *     "programId": "683d8bc27aebaa53fce72df2",
 *     "imprintId": "663a05d5c986d59858066ea9",
 *     "imprintResult": {
 *       "imprintId": "663a05d5c986d59858066ea9",
 *       "imprintName": "Leadership",
 *       "indexValue": 850,
 *       "category": "Élevé"
 *     },
 *     "isIndividualExam": false,
 *     "parentExamId": null,
 *     "status": "Completed"
 *   },
 *   "message": "Imprint score retrieved successfully"
 * }
 */
router.get(
  "/imprint-program-score/:examId/:imprintId/:programId",
  asyncHandler(imprintController.getImprintProgramScore)
);

/**
 * @route POST /index-certificate/:examId
 * @desc Generate a confidence inclusive index certificate for an exam
 * @access Public
 * @param {string} examId - ID of the exam
 * @param {string} programId - ID of the program (optional in the body)
 * @returns {Object} Path to the generated index certificate
 */
router.get(
  "/index-certificate/:examId",
  asyncHandler(imprintController.generateIndexCertificateFromProgram)
);

/**
 * @route GET /imprint-index-certificate/:examId/:imprintId
 * @desc Generate an index certificate for a specific imprint (without program context)
 * @access Public
 * @param {string} examId - ID of the exam
 * @param {string} imprintId - ID of the specific imprint
 * @returns {Object} Path to the generated imprint index certificate
 */
router.get(
  "/imprint-index-certificate/:examId/:imprintId",
  asyncHandler(imprintController.generateImprintIndexCertificate)
);

/**
 * @route GET /exam-index-certificate/:examId
 * @desc Generate an index certificate from exam data (without program context)
 * @access Public
 * @param {string} examId - ID of the exam
 * @returns {Object} Path to the generated global index certificate
 */
router.get(
  "/exam-index-certificate/:examId",
  asyncHandler(imprintController.generateIndexCertificateFromExam)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/calculate-initial-indices/{examId}/{projectId}:
 *   post:
 *     summary: Calculate and save initial indices for a program candidature (Scenario B)
 *     description: |
 *       This endpoint is called after a user completes their evaluation for a project
 *       within a program context. It calculates both:
 *       - Program-specific index (saved in ProgramProject.initialIndex) - based on program participants
 *       - Global population index (saved in Exam.score) - based on all Xkorin population
 *
 *       The ProgramProject is found using the combination of programId (from body) and projectId (from path).
 *
 *       Use cases:
 *       - Scenario B: User applies to a program with a non-evaluated project, then completes evaluation
 *       - Can also be used to recalculate indices if needed
 *     tags: [Imprint Evaluation]
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the completed exam
 *         example: "68dd1ed28cbdc2ba4bda3218"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "675a1234dcba5678ef901234"
 *       - in: header
 *         name: Accept-Language
 *         schema:
 *           type: string
 *           enum: [fr, en]
 *           default: en
 *         description: Language code for localized responses
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - programId
 *             properties:
 *               programId:
 *                 type: string
 *                 description: The unique identifier of the program
 *                 example: "673b9876abcd1234ef567890"
 *     responses:
 *       200:
 *         description: Indices calculated and saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     examId:
 *                       type: string
 *                       description: ID of the exam
 *                     programProjectId:
 *                       type: string
 *                       description: ID of the ProgramProject
 *                     globalScore:
 *                       type: number
 *                       description: Global population score (saved in Exam.score)
 *                       example: 825
 *                     programScore:
 *                       type: number
 *                       description: Program-specific score (saved in ProgramProject.initialIndex.score)
 *                       example: 845
 *                     programProject:
 *                       type: object
 *                       description: Updated ProgramProject object
 *                 message:
 *                   type: string
 *                   example: "Les indices ont été calculés et sauvegardés avec succès"
 *       400:
 *         description: Missing required parameters
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "MISSING_PARAMETERS"
 *                 message:
 *                   type: string
 *                   example: "Les paramètres examId, projectId et programId sont requis"
 *       500:
 *         description: Internal server error during calculation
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
 *                   example: "Une erreur est survenue lors du calcul des indices"
 */
router.post(
  "/calculate-initial-indices/:examId/:projectId",
  asyncHandler(imprintController.calculateInitialIndicesForProgram)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/certificates/all:
 *   get:
 *     summary: Download all certificates for all projects in a program (ZIP)
 *     description: |
 *       Generates a ZIP file containing certificates for all group exams (projects)
 *       in the specified program. Each certificate includes the average scores
 *       from all team members' individual evaluations.
 *     tags: [Program Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *     responses:
 *       200:
 *         description: ZIP file with all certificates
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Program not found or no projects in program
 */
router.get(
  "/program/:programId/certificates/all",
  asyncHandler(imprintController.downloadAllProgramCertificates)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/certificate:
 *   get:
 *     summary: Download certificate for one project in a program (group exam)
 *     description: |
 *       Generates a certificate for a specific project (group exam) in a program.
 *       The certificate shows the average scores from all team members' individual evaluations.
 *     tags: [Program Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *     responses:
 *       200:
 *         description: Certificate PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project not found or not in program
 */
router.get(
  "/program/:programId/project/:projectId/certificate",
  asyncHandler(imprintController.downloadProjectCertificate)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/team-certificates:
 *   get:
 *     summary: Download certificates for all team members of a project (ZIP)
 *     description: |
 *       Generates a ZIP file containing individual certificates for all team members
 *       who have completed their evaluation for the specified project.
 *     tags: [Program Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *     responses:
 *       200:
 *         description: ZIP file with all team member certificates
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project not found or no completed evaluations
 */
router.get(
  "/program/:programId/project/:projectId/team-certificates",
  asyncHandler(imprintController.downloadTeamCertificates)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/imprint/{imprintId}/certificate:
 *   get:
 *     summary: Download imprint certificate for one project (group exam)
 *     description: |
 *       Generates a certificate for a specific imprint of a project (group exam) in a program.
 *       The certificate shows the average score from all team members' individual evaluations
 *       for this specific imprint. Uses ImprintExam parent score.
 *     tags: [Program Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the imprint (e.g., well-being, governance)
 *         example: "663a05d5c986d59858066ea9"
 *     responses:
 *       200:
 *         description: Imprint certificate PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project, imprint or program not found
 */
router.get(
  "/program/:programId/project/:projectId/imprint/:imprintId/certificate",
  asyncHandler(imprintController.downloadProjectImprintCertificate)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/imprint/{imprintId}/team-certificates:
 *   get:
 *     summary: Download imprint certificates for all team members of a project (ZIP)
 *     description: |
 *       Generates a ZIP file containing individual imprint certificates for all team members
 *       who have completed their evaluation for the specified imprint.
 *       Each certificate shows the member's individual score for this specific imprint.
 *     tags: [Program Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the imprint
 *         example: "663a05d5c986d59858066ea9"
 *     responses:
 *       200:
 *         description: ZIP file with all team member imprint certificates
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project, imprint or no completed evaluations found
 */
router.get(
  "/program/:programId/project/:projectId/imprint/:imprintId/team-certificates",
  asyncHandler(imprintController.downloadTeamImprintCertificates)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/member/{memberId}/imprint/{imprintId}/certificate:
 *   get:
 *     summary: Download imprint certificate for a specific team member
 *     description: |
 *       Generates an imprint certificate for a specific team member in a project.
 *       The certificate shows the member's individual score for the specified imprint.
 *     tags: [Program Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the team member (User ID or UserOrganisation ID)
 *         example: "6753abc123def456789abcde"
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the imprint
 *         example: "663a05d5c986d59858066ea9"
 *     responses:
 *       200:
 *         description: Member imprint certificate PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Member, project, imprint or program not found
 */
router.get(
  "/program/:programId/project/:projectId/member/:memberId/imprint/:imprintId/certificate",
  asyncHandler(imprintController.downloadMemberImprintCertificate)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/program/{programId}/project/{projectId}/imprint-certificates/all:
 *   get:
 *     summary: Download all imprint certificates for a project (ZIP)
 *     description: |
 *       Generates a ZIP file containing certificates for all imprints of a project.
 *       Each certificate shows the average score from all team members for that imprint.
 *       Uses ImprintExam parent scores.
 *     tags: [Program Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the program
 *         example: "69523dd70b7170fa6a413ecf"
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *     responses:
 *       200:
 *         description: ZIP file with all imprint certificates
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project or program not found, or no imprint scores available
 */
router.get(
  "/program/:programId/project/:projectId/imprint-certificates/all",
  asyncHandler(imprintController.downloadAllProjectImprintCertificates)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/project/{projectId}/imprint/{imprintId}/group-certificate:
 *   get:
 *     summary: Download imprint certificate for a project group (without program context)
 *     description: |
 *       Generates a certificate for a specific imprint of a project group without requiring a program.
 *       The certificate shows the average score from all team members' individual evaluations
 *       for this specific imprint. Uses ImprintExam parent score.
 *     tags: [Group Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *       - in: path
 *         name: imprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the imprint (e.g., well-being, governance)
 *         example: "663a05d5c986d59858066ea9"
 *     responses:
 *       200:
 *         description: Group imprint certificate PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project or imprint not found, or no team evaluations completed
 */
router.get(
  "/project/:projectId/imprint/:imprintId/group-certificate",
  asyncHandler(imprintController.downloadGroupImprintCertificate)
);

/**
 * @swagger
 * /xkorin/api/v1/front-office/imprint/project/{projectId}/imprint-certificates/all:
 *   get:
 *     summary: Download all imprint certificates for a project group (ZIP, without program context)
 *     description: |
 *       Generates a ZIP file containing certificates for all imprints of a project group.
 *       Each certificate shows the average score from all team members for that imprint.
 *       Uses ImprintExam parent scores. Does not require a program context.
 *     tags: [Group Imprint Certificates]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the project
 *         example: "69531f3be5dc0e6b5d62b082"
 *     responses:
 *       200:
 *         description: ZIP file with all group imprint certificates
 *         content:
 *           application/zip:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Project not found, or no imprint scores available
 */
router.get(
  "/project/:projectId/imprint-certificates/all",
  asyncHandler(imprintController.downloadAllGroupImprintCertificates)
);

module.exports = router;
