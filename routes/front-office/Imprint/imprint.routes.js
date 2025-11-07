const Joi = require("joi");
const express = require("express");
const router = express.Router();
const ImprintRepository = require("../../../repositories/ImprintRepository");
const logger = require("../../../logger");
const asyncHandler = require("../../../middlewares/asyncHandler");
const imprintController = require("../../../controllers/imprint.controller");
const imprintCrudController= require("../../../controllers/ImprintCrudController")
/**
 * @route GET /variable-questions/:profilId/:subcategoryId/:isoCode
 * @desc Get variable questions for imprints
 * @access Public
 * @param {string} profilId - The ID of the profile
 * @param {string} subcategoryId - The ID of the subcategory
 * @param {string} isoCode - The ISO code for the language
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
router.get("/list", asyncHandler(imprintCrudController.getAllImprints.bind(imprintCrudController)));
router.get("/list2", asyncHandler(imprintController.getListImprint));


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
 * @route GET /continue-evaluation-full/:subcategoryId/:profilId/:examId
 * @description Retrieves the complete structure of imprints for an exam with evaluation status
 * @access Public
 * @param {string} subcategoryId - The ID of the subcategory
 * @param {string} profilId - The ID of the profile
 * @param {string} examId - The ID of the exam
 * @returns {Object} JSON object containing the evaluation data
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
 * @route GET /population-imprint/:imprintId/:examId
 * @desc Calculate imprint for a specific exam using population importance weights
 * @access Public
 * @param {string} imprintId - The ID of the imprint to calculate
 * @param {string} examId - The ID of the exam
 * @returns {Object} Calculated imprint value using population importance weights
 */
router.get(
  "/population-imprint/:imprintId/:examId",
  asyncHandler(imprintController.calculatePopulationImprintForExam)
);

/**
 * @route GET /global-population-index/:examId
 * @desc Calculate the index for the total population
 * @access Public
 * @param {string} examId - ID of the exam to evaluate
 * @returns {Object} Calculated indices for all imprints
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

module.exports = router;
