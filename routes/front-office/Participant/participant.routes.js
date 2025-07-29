const express = require("express");
const router = express.Router();
const Joi = require("joi");
const multer = require("multer");
const path = require("path");
const ParticipantController = require("../../../controllers/participant.controller");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const phaseTransitionController = require("../../../controllers/phaseTransition.controller");

// Schema for creating multiple participants
const participantsBatchCreateSchema = Joi.array()
  .items(
    Joi.object({
      email: Joi.string().email().required(),
      tel: Joi.string().allow("", null),
      programId: Joi.string().required(),
      promoterName: Joi.string().allow("", null),
      companyName: Joi.string().allow("", null),
    })
  )
  .min(1)
  .required();

// schema for creating a participant
const participantCreateSchema = Joi.object({
  email: Joi.string().email().required(),
  tel: Joi.string().allow("", null),
  programId: Joi.string().required(),
  promoterName: Joi.string().allow("", null),
  companyName: Joi.string().allow("", null),
});

// schema for linking a usager to a participant
const linkUsagerSchema = Joi.object({
  code: Joi.string().required(),
  usagerId: Joi.string().required(),
});

/**
 * @route POST /create
 * @desc Create a new participant
 * @access Private
 */
router.post(
  "/create",
  validateSchema(participantCreateSchema),
  asyncHandler(ParticipantController.createParticipant)
);

/**
 * @route POST /create-with-list
 * @desc Create multiple participants in batch
 * @access Private
 */
router.post(
  "/create-with-list",
  validateSchema(participantsBatchCreateSchema),
  asyncHandler(ParticipantController.createMultipleParticipants)
);
/**
 * @route GET /program/:programId
 * @desc Get all participants for a program
 * @access Private
 */
router.get(
  "/program/:programId",
  asyncHandler(ParticipantController.getParticipantsByProgram)
);

/**
 * @route GET /program/:programId/evolution
 * @desc Get the evolution of participant count by status for a program
 * @access Private
 */
router.get(
  "/program/:programId/evolution",
  asyncHandler(ParticipantController.getParticipantEvolutionByProgram)
);

/**
 * @route GET /code/:code
 * @desc Get participant by code
 * @access Public
 */
router.get(
  "/code/:code",
  asyncHandler(ParticipantController.getParticipantByCode)
);

/**
 * @route GET /institution/:institutionId
 * @desc Get all participants from programs of an institution
 * @access Private
 */
router.get(
  "/institution/:institutionId",
  asyncHandler(ParticipantController.getParticipantsByInstitutionId)
);
/**
 * @route POST /link-usager
 * @desc Link a usager to a participant
 * @access Public
 */
router.post(
  "/link-usager",
  validateSchema(linkUsagerSchema),
  asyncHandler(ParticipantController.linkUsagerToParticipant)
);

/**
 * @route GET /program/:programId/participants/evolution
 * @desc Get the evolution of participant count for a program
 * @access Private
 */
router.get(
  "/program/:programId/participants/evolution",
  asyncHandler(ParticipantController.getParticipantCountEvolution)
);

/**
 * @route GET /institution/:institutionId/participants/selection-rate
 * @desc Get the selection rate of participants for an institution
 * @access Private
 */
router.get(
  "/institution/:institutionId/participants/selection-rate",
  asyncHandler(ParticipantController.getParticipantSelectionRate)
);

/**
 * @route GET /participants/global-selection-rate
 * @desc Get the global selection rate of participants across all programs
 * @access Private
 */
router.get(
  "/participants/global-selection-rate",
  asyncHandler(ParticipantController.getGlobalParticipantSelectionRate)
);

/**
 * @route GET /participants/growth-rate/:institutionId
 * @desc Get the growth rate of participants for an institution
 * @access Private
 */
router.get(
  "/participants/growth-rate/:institutionId",
  asyncHandler(ParticipantController.getParticipantGrowthRate)
);

/**
 * @route GET /participants/selected/:institutionId
 * @desc Get the count of selected participants for an institution
 * @access Private
 */
router.get(
  "/participants/selected/:institutionId",
  asyncHandler(ParticipantController.getSelectedParticipantsCount)
);

/**
 * @route GET /participants/selection-rate-comparison/:institutionId
 * @desc Get the selection rate comparison with previous month for an institution
 * @access Private
 */
router.get(
  "/participants/selection-rate-comparison/:institutionId",
  asyncHandler(ParticipantController.getSelectionRateComparison)
);

/**
 * @route GET /participants/by-phase/:institutionId
 * @desc Get the number of participants by phase and status for an institution
 * @access Private
 */
router.get(
  "/participants/by-phase/:institutionId",
  asyncHandler(ParticipantController.getParticipantsByPhase)
);

/**
 * @route GET /participants/by-phase/program/:programId
 * @desc Get the number of participants by phase and status for a specific program
 * @access Private
 */
router.get(
  "/participants/by-phase/program/:programId",
  asyncHandler(ParticipantController.getParticipantsByPhaseForProgram)
);

/**
 * @route GET /participants/evolution-status/:programId/:phaseId
 * @desc History of the evolution of the number of participants for a specific phase
 * @access Private
 */
router.get(
  "/participants/evolution-status/:programId/:phaseId",
  asyncHandler(ParticipantController.getParticipantEvolutionStatus)
);

/**
 * @route GET /:programId/eligibility
 * @desc Get participants of a program with their eligibility percentages
 * @access Private
 * @param {string} programId - The ID of the program
 * @param {number} page - Page number for pagination (optional)
 * @param {number} limit - Number of items per page (optional)
 * @param {string} sortBy - Field to sort by (optional)
 * @param {string} sortOrder - Sort order: 'asc' or 'desc' (optional)
 */
router.get(
  "/:programId/eligibility",
  asyncHandler(ParticipantController.getParticipantsEligibility)
);

/**
 * @route POST /:programId/deadline-notifications
 * @desc Send deadline notification emails to all participants of a program
 * @access Private
 * @param {string} programId - The ID of the program
 */
router.post(
  "/:programId/deadline-notifications",
  asyncHandler(ParticipantController.sendDeadlineNotifications)
);

/**
 * @route POST /:programId/process-by-threshold
 * @desc Process participants approval/rejection based on eligibility threshold
 * @access Private
 * @param {string} programId - The ID of the program
 * @param {number} threshold - Eligibility threshold percentage (0-100)
 * @param {boolean} sendEmails - Whether to send notification emails
 */
router.post(
  "/:programId/process-by-threshold",
  asyncHandler(ParticipantController.processParticipantsByThreshold)
);

// Get preselected candidates for a program
router.get(
  "/preselected-candidates/:programId",
  phaseTransitionController.getPreselectedCandidates
);


/**
 * @route GET /:programId/summary
 * @desc Get participants summary by status for a program
 * @access Private
 * @param {string} programId - The ID of the program
 */
router.get(
  "/:programId/summary",
  asyncHandler(ParticipantController.getParticipantsSummaryByStatus)
);

module.exports = router;
