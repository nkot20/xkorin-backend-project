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
 * @swagger
 * /participant/program/{programId}:
 *   get:
 *     summary: Get participants for a program with optional filters
 *     description: Retrieve participants for a specific program with optional filtering by phase, step, status, and pagination
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: phaseId
 *         required: false
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Filter participants by phase ID
 *         example: "507f1f77bcf86cd799439012"
 *       - in: query
 *         name: stepId
 *         required: false
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Filter participants by step ID
 *         example: "507f1f77bcf86cd799439013"
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [REGISTERED, REJECTED, PENDING, APPROVED, COMPLETED]
 *         description: Filter participants by status
 *         example: "REGISTERED"
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Participants retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         format: objectId
 *                         example: "507f1f77bcf86cd799439014"
 *                       email:
 *                         type: string
 *                         format: email
 *                         example: "participant@example.com"
 *                       tel:
 *                         type: string
 *                         example: "+237123456789"
 *                       programId:
 *                         type: string
 *                         format: objectId
 *                         example: "507f1f77bcf86cd799439011"
 *                       promoterName:
 *                         type: string
 *                         example: "Jean Dupont"
 *                       companyName:
 *                         type: string
 *                         example: "Entreprise ABC"
 *                       status:
 *                         type: string
 *                         enum: [REGISTERED, REJECTED, PENDING, APPROVED, COMPLETED]
 *                         example: "REGISTERED"
 *                       registeredAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-01-15T08:00:00.000Z"
 *                       eligibilityPercentage:
 *                         type: number
 *                         minimum: 0
 *                         maximum: 100
 *                         example: 85
 *                       currentProject:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             format: objectId
 *                           projectId:
 *                             type: string
 *                             format: objectId
 *                           phases_status:
 *                             type: array
 *                             items:
 *                               type: object
 *                       currentStepInfo:
 *                         type: object
 *                         properties:
 *                           stepStatus:
 *                             type: string
 *                             example: "CANDIDATURE_SUBMITTED"
 *                           statusData:
 *                             type: object
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                       programSteps:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             stepId:
 *                               type: string
 *                               format: objectId
 *                             stepName:
 *                               type: string
 *                               example: "Candidature"
 *                             phaseId:
 *                               type: string
 *                               format: objectId
 *                             phaseName:
 *                               type: string
 *                               example: "Identification des bénéficiaires"
 *                             phaseNumber:
 *                               type: number
 *                               example: 1
 *                             startDate:
 *                               type: string
 *                               format: date-time
 *                             endDate:
 *                               type: string
 *                               format: date-time
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     totalItems:
 *                       type: integer
 *                       example: 47
 *                     itemsPerPage:
 *                       type: integer
 *                       example: 10
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                     hasPreviousPage:
 *                       type: boolean
 *                       example: false
 *                 filters:
 *                   type: object
 *                   properties:
 *                     programId:
 *                       type: string
 *                       format: objectId
 *                     phaseId:
 *                       type: string
 *                       format: objectId
 *                       nullable: true
 *                     stepId:
 *                       type: string
 *                       format: objectId
 *                       nullable: true
 *                     status:
 *                       type: string
 *                       nullable: true
 *       400:
 *         description: Bad request - Invalid parameters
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
 *                   example: "PROGRAM_ID_REQUIRED"
 *                 message:
 *                   type: string
 *                   example: "Program ID is required"
 *       404:
 *         description: Program not found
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
 *                   example: "PROGRAM_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program not found"
 *       500:
 *         description: Internal server error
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
 *                   example: "INTERNAL_SERVER_ERROR"
 *                 message:
 *                   type: string
 *                   example: "An error occurred while fetching participants"
 *     examples:
 *       - summary: Get all participants
 *         description: Retrieve all participants for a program
 *         value:
 *           url: "/participant/program/507f1f77bcf86cd799439011"
 *       - summary: Filter by phase
 *         description: Get participants in a specific phase
 *         value:
 *           url: "/participant/program/507f1f77bcf86cd799439011?phaseId=507f1f77bcf86cd799439012"
 *       - summary: Filter by step
 *         description: Get participants in a specific step
 *         value:
 *           url: "/participant/program/507f1f77bcf86cd799439011?stepId=507f1f77bcf86cd799439013"
 *       - summary: Filter by status with pagination
 *         description: Get registered participants with pagination
 *         value:
 *           url: "/participant/program/507f1f77bcf86cd799439011?status=REGISTERED&page=1&limit=10"
 *       - summary: Combined filters
 *         description: Get participants with multiple filters
 *         value:
 *           url: "/participant/program/507f1f77bcf86cd799439011?phaseId=507f1f77bcf86cd799439012&stepId=507f1f77bcf86cd799439013&status=REGISTERED&page=2&limit=5"
 */
router.get(
  "/program/:programId",
  asyncHandler(ParticipantController.getParticipantsByProgramWithFilters)
);

/**
 * @swagger
 * /participant/program/{programId}/phases:
 *   get:
 *     summary: Get all phases for a program
 *     description: Retrieve all phases associated with a program to help with filtering participants
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Phases retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         format: objectId
 *                       name:
 *                         type: string
 *                         example: "Identification des bénéficiaires"
 *                       description:
 *                         type: string
 *                         example: "Phase d'identification et de sélection des bénéficiaires"
 *                       number:
 *                         type: number
 *                         example: 1
 *                       startDate:
 *                         type: string
 *                         format: date-time
 *                       endDate:
 *                         type: string
 *                         format: date-time
 *                       stepCount:
 *                         type: number
 *                         example: 3
 *                       steps:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             _id:
 *                               type: string
 *                               format: objectId
 *                             name:
 *                               type: string
 *                               example: "Candidature"
 *                             description:
 *                               type: string
 *                             number:
 *                               type: number
 *                             startDate:
 *                               type: string
 *                               format: date-time
 *                             endDate:
 *                               type: string
 *                               format: date-time
 *                             statut:
 *                               type: string
 *                               example: "active"
 *       404:
 *         description: Program not found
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
 *                   example: "PROGRAM_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program not found"
 */
router.get(
  "/program/:programId/phases",
  asyncHandler(ParticipantController.getProgramPhases)
);

/**
 * @swagger
 * /participant/program/{programId}/phases/{phaseId}/steps:
 *   get:
 *     summary: Get all steps for a specific phase in a program
 *     description: Retrieve all steps within a specific phase of a program
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *       - in: path
 *         name: phaseId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the phase
 *         example: "507f1f77bcf86cd799439012"
 *     responses:
 *       200:
 *         description: Phase steps retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         format: objectId
 *                       name:
 *                         type: string
 *                         example: "Candidature"
 *                       description:
 *                         type: string
 *                         example: "Soumission des candidatures"
 *                       number:
 *                         type: number
 *                         example: 1
 *                       phaseId:
 *                         type: string
 *                         format: objectId
 *                       startDate:
 *                         type: string
 *                         format: date-time
 *                       endDate:
 *                         type: string
 *                         format: date-time
 *                       statut:
 *                         type: string
 *                         example: "active"
 *                       durationInDays:
 *                         type: number
 *                         example: 15
 *       404:
 *         description: Program not found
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
 *                   example: "PROGRAM_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program not found"
 */
router.get(
  "/program/:programId/phases/:phaseId/steps",
  asyncHandler(ParticipantController.getProgramPhaseSteps)
);

/**
 * @swagger
 * /participant/program/{programId}/steps:
 *   get:
 *     summary: Get all steps for a program (across all phases)
 *     description: Retrieve all steps across all phases of a program
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Program steps retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         format: objectId
 *                       name:
 *                         type: string
 *                         example: "Candidature"
 *                       description:
 *                         type: string
 *                         example: "Soumission des candidatures"
 *                       number:
 *                         type: number
 *                         example: 1
 *                       phaseId:
 *                         type: string
 *                         format: objectId
 *                       phaseName:
 *                         type: string
 *                         example: "Identification des bénéficiaires"
 *                       phaseNumber:
 *                         type: number
 *                         example: 1
 *                       startDate:
 *                         type: string
 *                         format: date-time
 *                       endDate:
 *                         type: string
 *                         format: date-time
 *                       statut:
 *                         type: string
 *                         example: "active"
 *                       durationInDays:
 *                         type: number
 *                         example: 15
 *       404:
 *         description: Program not found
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
 *                   example: "PROGRAM_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program not found"
 */
router.get(
  "/program/:programId/steps",
  asyncHandler(ParticipantController.getProgramSteps)
);

/**
 * @swagger
 * /participant/{participantId}/reinitialize-steps:
 *   post:
 *     summary: Reinitialize steps for a participant's project
 *     description: Recreate ProgramProjectStep records for a participant's project (useful for fixing missing steps)
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participantId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the participant
 *         example: "507f1f77bcf86cd799439014"
 *     responses:
 *       200:
 *         description: Steps reinitialized successfully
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
 *                   example: "Steps reinitialized successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     participantId:
 *                       type: string
 *                       format: objectId
 *                     programProjectId:
 *                       type: string
 *                       format: objectId
 *                     programId:
 *                       type: string
 *                       format: objectId
 *                     deletedStepsCount:
 *                       type: number
 *                       example: 0
 *                     createdStepsCount:
 *                       type: number
 *                       example: 3
 *                     steps:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           stepId:
 *                             type: string
 *                             format: objectId
 *                           status:
 *                             type: string
 *                             example: "pending_action"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       404:
 *         description: Participant not found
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
 *                   example: "PARTICIPANT_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Participant not found"
 *       500:
 *         description: Internal server error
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
 *                   example: "INTERNAL_SERVER_ERROR"
 *                 message:
 *                   type: string
 *                   example: "An error occurred while reinitializing steps"
 */
router.post(
  "/:participantId/reinitialize-steps",
  asyncHandler(ParticipantController.reinitializeParticipantSteps)
);

/**
 * @swagger
 * /participant/{participantId}/debug-steps:
 *   get:
 *     summary: Debug step initialization for a participant
 *     description: Get detailed information about why steps might not be initialized for a participant
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participantId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the participant
 *         example: "507f1f77bcf86cd799439014"
 *     responses:
 *       200:
 *         description: Debug information retrieved successfully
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
 *                     participant:
 *                       type: object
 *                     programProject:
 *                       type: object
 *                       nullable: true
 *                     phasePrograms:
 *                       type: array
 *                     programSteps:
 *                       type: array
 *                     existingProgramProjectSteps:
 *                       type: array
 *                     issues:
 *                       type: array
 *                       items:
 *                         type: string
 *       404:
 *         description: Participant not found
 */
router.get(
  "/:participantId/debug-steps",
  asyncHandler(ParticipantController.debugParticipantSteps)
);

/**
 * @swagger
 * /participant/program/{programId}/create-program-steps:
 *   post:
 *     summary: Create ProgramStep records for a program
 *     description: Create ProgramStep records from Phase and Step models for a program
 *     tags:
 *       - Participants
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 description: Start date for the first step
 *                 example: "2025-01-15T00:00:00.000Z"
 *               stepDurationDays:
 *                 type: number
 *                 description: Duration in days for each step
 *                 default: 15
 *                 example: 15
 *     responses:
 *       200:
 *         description: ProgramStep records created successfully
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
 *                   example: "ProgramStep records created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     programId:
 *                       type: string
 *                       format: objectId
 *                     createdStepsCount:
 *                       type: number
 *                       example: 3
 *                     programSteps:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             format: objectId
 *                           stepId:
 *                             type: string
 *                             format: objectId
 *                           stepName:
 *                             type: string
 *                           startDate:
 *                             type: string
 *                             format: date-time
 *                           endDate:
 *                             type: string
 *                             format: date-time
 *                           durationInDays:
 *                             type: number
 *       404:
 *         description: Program not found
 */
router.post(
  "/program/:programId/create-program-steps",
  asyncHandler(ParticipantController.createProgramSteps)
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
 * @route GET /participants/by-phase/:userOrganisationId
 * @desc Get the number of participants by phase and status for a user organisation
 * @access Private
 */
router.get(
  "/participants/by-phase/:userOrganisationId",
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
