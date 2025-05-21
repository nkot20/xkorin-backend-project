const express = require("express");
const router = express.Router();
const Joi = require("joi");
const multer = require("multer");
const path = require("path");
const participantController = require("../../../controllers/participant.controller");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Schema for creating multiple participants
const participantsBatchCreateSchema = Joi.array().items(
  Joi.object({
    email: Joi.string().email().required(),
    tel: Joi.string().allow("", null),
    programId: Joi.string().required(),
    promoterName: Joi.string().allow("", null),
    companyName: Joi.string().allow("", null),
  })
).min(1).required();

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
  asyncHandler(participantController.createParticipant)
);

/**
 * @route POST /create-with-list
 * @desc Create multiple participants in batch
 * @access Private
 */
router.post(
  "/create-with-list",
  validateSchema(participantsBatchCreateSchema),
  asyncHandler(participantController.createMultipleParticipants)
);
/**
 * @route GET /program/:programId
 * @desc Get all participants for a program
 * @access Private
 */
router.get(
  "/program/:programId",
  asyncHandler(participantController.getParticipantsByProgram)
);

/**
 * @route GET /code/:code
 * @desc Get participant by code
 * @access Public
 */
router.get(
  "/code/:code",
  asyncHandler(participantController.getParticipantByCode)
);

/**
 * @route GET /institution/:institutionId
 * @desc Get all participants from programs of an institution
 * @access Private
 */
router.get(
  "/institution/:institutionId",
  asyncHandler(participantController.getParticipantsByInstitutionId)
); 
/**
 * @route POST /link-usager
 * @desc Link a usager to a participant
 * @access Public
 */
router.post(
  "/link-usager",
  validateSchema(linkUsagerSchema),
  asyncHandler(participantController.linkUsagerToParticipant)
);



/**
 * @route GET /institution/:institutionId/participants/evolution
 * @desc Get the evolution of participant count for an institution
 * @access Private
 */
router.get(
  "/institution/:institutionId/participants/evolution",
  asyncHandler(participantController.getParticipantCountEvolution)
);

/**
 * @route GET /institution/:institutionId/participants/selection-rate
 * @desc Get the selection rate of participants for an institution
 * @access Private
 */
router.get(
  "/institution/:institutionId/participants/selection-rate",
  asyncHandler(participantController.getParticipantSelectionRate)
);

/**
 * @route GET /participants/global-selection-rate
 * @desc Get the global selection rate of participants across all programs
 * @access Private
 */
router.get(
  "/participants/global-selection-rate",
  asyncHandler(participantController.getGlobalParticipantSelectionRate)
);

/**
 * @route GET /participants/growth-rate/:institutionId
 * @desc Get the growth rate of participants for an institution
 * @access Private
 */
router.get(
  "/participants/growth-rate/:institutionId",
  asyncHandler(participantController.getParticipantGrowthRate)
);

/**
 * @route GET /participants/selected/:institutionId
 * @desc Get the count of selected participants for an institution
 * @access Private
 */
router.get(
  "/participants/selected/:institutionId",
  asyncHandler(participantController.getSelectedParticipantsCount)
);

/**
 * @route GET /participants/selection-rate-comparison/:institutionId
 * @desc Get the selection rate comparison with previous month for an institution
 * @access Private
 */
router.get(
  "/participants/selection-rate-comparison/:institutionId",
  asyncHandler(participantController.getSelectionRateComparison)
);

/**
 * @route GET /participants/by-phase/:institutionId
 * @desc Obtenir le nombre de participants par phase et par statut pour une institution
 * @access Private
 */
router.get(
  "/participants/by-phase/:institutionId",
  asyncHandler(participantController.getParticipantsByPhase)
);

/**
 * @route GET /participants/evolution-status/:programId/:phaseId
 * @desc Historique de l'évolution mensuelle du nombre de participants pour une phase spécifique
 * @access Private
 */
router.get(
  "/participants/evolution-status/:programId/:phaseId",
  asyncHandler(participantController.getParticipantEvolutionStatus)
);

module.exports = router;
