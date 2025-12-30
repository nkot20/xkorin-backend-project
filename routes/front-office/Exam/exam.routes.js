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
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);
const examCreateSchema = Joi.object({
  userOrganisationId: Joi.string().length(24).required(),
  projectId: Joi.string().length(24).required(),
  // Optional extra fields
  aim: Joi.string().optional(),
  amount: Joi.number().optional(),
}).unknown(false);

/**
 * @route POST /create
 * @desc Create a new exam
 * @access Public
 * @param {Object} body - Exam data including institutionId, usagerId, aim, and amount
 */
/**
 * @swagger
 * /front-office/exam/create:
 *   post:
 *     summary: Create an exam using existing CorporateProject link
 *     description: Creates an exam by finding the CorporateProject that links the given UserOrganisation and Project, then using that CorporateProject ID in the exam
 *     tags: [Exam]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userOrganisationId, projectId]
 *             properties:
 *               userOrganisationId:
 *                 type: string
 *                 description: ID of UserOrganisation document
 *               projectId:
 *                 type: string
 *                 description: ID of Project document
 *               aim:
 *                 type: string
 *                 description: Optional exam aim/objective
 *               amount:
 *                 type: number
 *                 description: Optional exam amount
 *     responses:
 *       201:
 *         description: Exam created successfully using CorporateProject link
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 exam:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     corporateProjectId:
 *                       type: string
 *                       description: ID of the CorporateProject linking UserOrganisation and Project
 *                     status:
 *                       type: string
 *                       enum: [todo, "in progress", completed]
 *                     audited:
 *                       type: boolean
 *                     score:
 *                       type: number
 *                     aim:
 *                       type: string
 *                     amount:
 *                       type: number
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 corporateProject:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     userOrganisationId:
 *                       type: array
 *                       items:
 *                         type: string
 *                     projectId:
 *                       type: array
 *                       items:
 *                         type: string
 *                     isOwner:
 *                       type: boolean
 *       400:
 *         description: Missing or invalid parameters
 *       404:
 *         description: UserOrganisation, Project, or CorporateProject link not found
 *       500:
 *         description: Internal server error
 */
router.post(
  "/create",
  validateSchema(examCreateSchema), // Middleware de validation
  asyncHandler(examController.createExamForUserOrganisation)
);

/**
 * @route GET /:userOrganisationId/user-organisation
 * @desc Get all exams for a specific user organization
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/{userOrganisationId}/user-organisation:
 *   get:
 *     summary: Get all exams for a specific user organization
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of UserOrganisation document
 *     responses:
 *       200:
 *         description: List of exams for the user organization
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   projectId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   score:
 *                     type: number
 *                   audited:
 *                     type: boolean
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       404:
 *         description: UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:userOrganisationId/user-organisation",
  asyncHandler(examController.getExamsByUserOrganisationId)
);

/**
 * @route GET /details/:examId
 * @desc Get details of an exam by ID
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/details/{examId}:
 *   get:
 *     summary: Get details of an exam by ID
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: examId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the exam
 *     responses:
 *       200:
 *         description: Exam details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 exam:
 *                   type: object
 *                   description: Raw exam document
 *                 corporateProject:
 *                   type: object
 *                   nullable: true
 *                   description: CorporateProject linking the organization to the project
 *                 project:
 *                   type: object
 *                   nullable: true
 *                   description: Project associated with the exam
 *                 userOrganisation:
 *                   type: object
 *                   nullable: true
 *                   description: UserOrganisation that owns the project/exam
 *                 user:
 *                   type: object
 *                   nullable: true
 *                   description: User tied to the UserOrganisation (or legacy usager data when applicable)
 *       404:
 *         description: Exam not found
 *       500:
 *         description: Internal server error
 */
router.get("/details/:examId", asyncHandler(examController.getExamDetailsById));

/**
 * @route GET /all/exams
 * @desc Get all exams
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/all/exams:
 *   get:
 *     summary: Get all exams
 *     tags: [Exam]
 *     responses:
 *       200:
 *         description: List of all exams retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   projectId:
 *                     type: string
 *                   usagerId:
 *                     type: string
 *                   corporateProjectId:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [todo, "in progress", completed]
 *                   score:
 *                     type: number
 *                   audited:
 *                     type: boolean
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Internal server error
 */
router.get("/all/exams", asyncHandler(examController.getAllExams));

/**
 * @route GET /all/:institutionId
 * @desc Get all exams related to an institution
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/all/{institutionId}:
 *   get:
 *     summary: Get all exams related to an institution
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: institutionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the institution
 *     responses:
 *       200:
 *         description: List of exams related to the institution
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   projectId:
 *                     type: string
 *                   usagerId:
 *                     type: string
 *                   corporateProjectId:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [todo, "in progress", completed]
 *                   score:
 *                     type: number
 *                   audited:
 *                     type: boolean
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get(
  "/all/:institutionId",
  asyncHandler(examController.getExamsByInstitution)
);

/**
 * @route GET /programs/:programId/users/confidence-index
 * @desc Get CCI for all users in a specific program
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/programs/{programId}/users/confidence-index:
 *   get:
 *     summary: Get Confidence Index for all users in a specific program
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the program
 *     responses:
 *       200:
 *         description: Confidence indices for all users in the program
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   usagerId:
 *                     type: string
 *                   confidenceIndex:
 *                     type: number
 *                   userName:
 *                     type: string
 *       500:
 *         description: Internal server error
 */
router.get(
  "/programs/:programId/users/confidence-index",
  asyncHandler(examController.getAllUsersCCIForProgram)
);

/**
 * @route GET /project-stats/:usagerId
 * @desc Get project statistics for a specific user and global statistics
 * @access Public
 * @returns {Object} Object containing:
 *  - user: {totalProjects, statusDistribution} for the specific user
 *  - global: {totalProjects, statusDistribution} for all projects
 * Each statusDistribution contains count and percentage for each status (completed, in progress, audited)
 */
/**
 * @swagger
 * /front-office/exam/project-stats/{usagerId}:
 *   get:
 *     summary: Get project statistics for a specific user and global statistics
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: usagerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: Project statistics for user and global
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     totalProjects:
 *                       type: number
 *                     statusDistribution:
 *                       type: object
 *                       properties:
 *                         completed:
 *                           type: object
 *                           properties:
 *                             count:
 *                               type: number
 *                             percentage:
 *                               type: number
 *                         inProgress:
 *                           type: object
 *                           properties:
 *                             count:
 *                               type: number
 *                             percentage:
 *                               type: number
 *                         audited:
 *                           type: object
 *                           properties:
 *                             count:
 *                               type: number
 *                             percentage:
 *                               type: number
 *                 global:
 *                   type: object
 *                   properties:
 *                     totalProjects:
 *                       type: number
 *                     statusDistribution:
 *                       type: object
 *       500:
 *         description: Internal server error
 */
router.get(
  "/project-stats/:usagerId",
  asyncHandler(examController.getProjectStatistics)
);

/**
 * @route GET /confidence-index-evolution/:usagerId/:programId?/:projectId?
 * @desc Get evolution of the confidence index (min, max, avg, user)
 * @desc if programId and projectId are provided: indices for specific program and project
 * @desc if programId and projectId are not provided: global indices for all exams
 * @access Public
 * @returns {Object} Monthly data containing min, max, avg and user-specific CCI values
 */
/**
 * @swagger
 * /front-office/exam/confidence-index-evolution/{usagerId}/{programId}/{projectId}:
 *   get:
 *     summary: Get evolution of the confidence index (min, max, avg, user)
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: usagerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *       - in: path
 *         name: programId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the program
 *       - in: path
 *         name: projectId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the project
 *     responses:
 *       200:
 *         description: Monthly confidence index evolution data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   month:
 *                     type: string
 *                   year:
 *                     type: number
 *                   min:
 *                     type: number
 *                   max:
 *                     type: number
 *                   avg:
 *                     type: number
 *                   user:
 *                     type: number
 *       400:
 *         description: usagerId is required
 *       500:
 *         description: Internal server error
 */
router.get(
  "/confidence-index-evolution/:usagerId/:programId?/:projectId?",
  asyncHandler(examController.getConfidenceIndexEvolution)
);

/**
 * @route GET /programs/:programId/confidence-indices/:usagerId?
 * @desc Get comprehensive confidence indices for a program
 * @access Public
 * @returns {Object} Contains:
 *  - user: User's initialIndex, auditedIndex, lastIndex and graduated (change from last) if usagerId provided
 *  - global: Global stats with average initialIndex, auditedIndex, lastIndex and graduated for all users
 */
/**
 * @swagger
 * /front-office/exam/programs/{programId}/confidence-indices/{usagerId}:
 *   get:
 *     summary: Get comprehensive confidence indices for a program
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the program
 *       - in: path
 *         name: usagerId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the user
 *     responses:
 *       200:
 *         description: Comprehensive confidence indices for the program
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     initialIndex:
 *                       type: number
 *                     auditedIndex:
 *                       type: number
 *                     lastIndex:
 *                       type: number
 *                     graduated:
 *                       type: number
 *                 global:
 *                   type: object
 *                   properties:
 *                     initialIndex:
 *                       type: number
 *                     auditedIndex:
 *                       type: number
 *                     lastIndex:
 *                       type: number
 *                     graduated:
 *                       type: number
 *       400:
 *         description: programId is required
 *       500:
 *         description: Internal server error
 */
router.get(
  "/programs/:programId/confidence-indices/:usagerId?",
  asyncHandler(examController.getProgramConfidenceIndices)
);

/**
 * @route GET /programs/:programId/projects/:projectId/confidence-indices/:usagerId?
 * @desc Get comprehensive confidence indices for a specific program and project
 * @access Public
 * @returns {Object} Contains:
 *  - user: User's initialIndex, auditedIndex, lastIndex and graduated (change from last) if usagerId provided
 *  - global: Global stats with average initialIndex, auditedIndex, lastIndex and graduated for all users
 */
/**
 * @swagger
 * /front-office/exam/programs/{programId}/projects/{projectId}/confidence-indices/{usagerId}:
 *   get:
 *     summary: Get comprehensive confidence indices for a specific program and project
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the program
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project
 *       - in: path
 *         name: usagerId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional ID of the user
 *     responses:
 *       200:
 *         description: Comprehensive confidence indices for the program and project
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     initialIndex:
 *                       type: number
 *                     auditedIndex:
 *                       type: number
 *                     lastIndex:
 *                       type: number
 *                     graduated:
 *                       type: number
 *                 global:
 *                   type: object
 *                   properties:
 *                     initialIndex:
 *                       type: number
 *                     auditedIndex:
 *                       type: number
 *                     lastIndex:
 *                       type: number
 *                     graduated:
 *                       type: number
 *       400:
 *         description: programId and projectId are required
 *       500:
 *         description: Internal server error
 */
router.get(
  "/programs/:programId/projects/:projectId/confidence-indices/:usagerId?",
  asyncHandler(examController.getProgramProjectConfidenceIndices)
);

/**
 * @route GET /usagers/:usagerId/categories
 * @desc Get all exams with their categories for a specific user
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/usagers/{usagerId}/categories:
 *   get:
 *     summary: Get all exams with their categories for a specific user
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: usagerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: List of exams with their categories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   projectId:
 *                     type: string
 *                   usagerId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   score:
 *                     type: number
 *                   categories:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *       500:
 *         description: Internal server error
 */
router.get(
  "/usagers/:usagerId/categories",
  asyncHandler(examController.getExamsWithCategories)
);

/**
 * @route GET /user-organisations/:userOrganisationId/categories
 * @desc Get all exams with their categories for a specific user organization
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/user-organisations/{userOrganisationId}/categories:
 *   get:
 *     summary: Get all exams with their categories for a user organization
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of UserOrganisation document
 *     responses:
 *       200:
 *         description: List of exams with their categories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   projectId:
 *                     type: string
 *                   usagerId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   score:
 *                     type: number
 *                   categories:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *       404:
 *         description: UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user-organisations/:userOrganisationId/categories",
  asyncHandler(examController.getExamsWithCategoriesByUserOrganisation)
);

/**
 * @route GET /user-organisations/:userOrganisationId/program-projects
 * @desc Get all exams with their program-project relationships for a specific user organization
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/user-organisations/{userOrganisationId}/program-projects:
 *   get:
 *     summary: Get all exams with their program-project relationships for a user organization
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of UserOrganisation document
 *     responses:
 *       200:
 *         description: List of exams with program-project relationships
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   programProjectId:
 *                     type: string
 *                   program:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       acronym:
 *                         type: string
 *                       logoProgram:
 *                         type: string
 *                   project:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       title:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       financingNeeds:
 *                         type: number
 *                   phases_status:
 *                     type: object
 *                   exams:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         projectId:
 *                           type: string
 *                         status:
 *                           type: string
 *                         score:
 *                           type: number
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user-organisations/:userOrganisationId/program-projects",
  asyncHandler(examController.getExamsProgramProjectsByUserOrganisation)
);

/**
 * @route GET /usagers/:usagerId/applied-programs
 * @desc Get all programs that a user has applied to with their statuses
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/usagers/{usagerId}/applied-programs:
 *   get:
 *     summary: Get all programs that a user has applied to with their statuses
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: usagerId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user
 *     responses:
 *       200:
 *         description: List of programs the user has applied to
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       programId:
 *                         type: string
 *                       programName:
 *                         type: string
 *                       status:
 *                         type: string
 *                       appliedAt:
 *                         type: string
 *                         format: date-time
 *       500:
 *         description: Internal server error
 */
router.get(
  "/usagers/:usagerId/applied-programs",
  asyncHandler(examController.getUserAppliedPrograms)
);

/**
 * @route GET /user-organisations/:userOrganisationId/applied-programs
 * @desc Get all programs that a user organization has applied to with their statuses
 * @access Public
 */
/**
 * @swagger
 * /front-office/exam/user-organisations/{userOrganisationId}/applied-programs:
 *   get:
 *     summary: Get all programs that a user organization has applied to
 *     tags: [Exam]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of UserOrganisation document
 *     responses:
 *       200:
 *         description: List of programs the user organization has applied to
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       programId:
 *                         type: string
 *                       programName:
 *                         type: string
 *                       status:
 *                         type: string
 *                       appliedAt:
 *                         type: string
 *                         format: date-time
 *       404:
 *         description: UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user-organisations/:userOrganisationId/applied-programs",
  asyncHandler(examController.getUserAppliedProgramsByUserOrganisation)
);

// ===================================================================
// INDIVIDUAL / GROUP EVALUATION ROUTES
// ===================================================================

/**
 * @swagger
 * /front-office/exam/individual:
 *   post:
 *     summary: Create an individual evaluation exam linked to a group exam
 *     description: Creates an individual member evaluation that is linked to a parent group exam. The score of the group exam is automatically recalculated as the average of all individual exams.
 *     tags: [Exam - Individual Evaluation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [corporateProjectId, parentExamId]
 *             properties:
 *               corporateProjectId:
 *                 type: string
 *                 description: CorporateProject ID of the member creating the individual evaluation
 *               parentExamId:
 *                 type: string
 *                 description: ID of the group exam (parent) this individual exam is linked to
 *     responses:
 *       201:
 *         description: Individual exam created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 exam:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     corporateProjectId:
 *                       type: string
 *                     parentExamId:
 *                       type: string
 *                     status:
 *                       type: string
 *                     score:
 *                       type: number
 *       400:
 *         description: Invalid parameters or validation error
 *       404:
 *         description: Parent exam or CorporateProject not found
 *       409:
 *         description: Individual exam already exists for this member
 */
router.post("/individual", asyncHandler(examController.createIndividualExam));

/**
 * @swagger
 * /front-office/exam/{groupExamId}/individuals:
 *   get:
 *     summary: Get all individual exams for a group exam
 *     description: Returns all individual member evaluations linked to a specific group exam
 *     tags: [Exam - Individual Evaluation]
 *     parameters:
 *       - in: path
 *         name: groupExamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the group exam
 *     responses:
 *       200:
 *         description: List of individual exams
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       examId:
 *                         type: string
 *                       status:
 *                         type: string
 *                       score:
 *                         type: number
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       member:
 *                         type: object
 *                         properties:
 *                           corporateProjectId:
 *                             type: string
 *                           userOrganisationId:
 *                             type: string
 *                           isOwner:
 *                             type: boolean
 *                           user:
 *                             type: object
 *                             properties:
 *                               userId:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *       400:
 *         description: Invalid groupExamId format
 *       404:
 *         description: Group exam not found
 */
router.get(
  "/:groupExamId/individuals",
  asyncHandler(examController.getIndividualExams)
);

/**
 * @swagger
 * /front-office/exam/{groupExamId}/status:
 *   get:
 *     summary: Get group exam status with evaluation completion rate
 *     description: Returns the status of a group exam including completion rate of individual evaluations
 *     tags: [Exam - Individual Evaluation]
 *     parameters:
 *       - in: path
 *         name: groupExamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the group exam
 *     responses:
 *       200:
 *         description: Group exam status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     groupExamId:
 *                       type: string
 *                     groupScore:
 *                       type: number
 *                       description: Average score of all completed individual exams
 *                     groupStatus:
 *                       type: string
 *                     totalMembers:
 *                       type: number
 *                       description: Total number of members in the project
 *                     evaluatedMembers:
 *                       type: number
 *                       description: Number of members who have started their evaluation
 *                     completedEvaluations:
 *                       type: number
 *                       description: Number of completed individual evaluations
 *                     completionRate:
 *                       type: number
 *                       description: Percentage of completed evaluations (0-100)
 *       400:
 *         description: Invalid groupExamId format
 *       404:
 *         description: Group exam not found
 */
router.get("/:groupExamId/status", asyncHandler(examController.getGroupExamStatus));

/**
 * @swagger
 * /front-office/exam/{groupExamId}/evaluation-status:
 *   get:
 *     summary: Get detailed evaluation status for a group
 *     description: Returns detailed evaluation status including average individual score
 *     tags: [Exam - Individual Evaluation]
 *     parameters:
 *       - in: path
 *         name: groupExamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the group exam
 *     responses:
 *       200:
 *         description: Detailed group evaluation status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     groupExamId:
 *                       type: string
 *                     groupScore:
 *                       type: number
 *                     groupStatus:
 *                       type: string
 *                     totalMembers:
 *                       type: number
 *                     evaluatedMembers:
 *                       type: number
 *                     completedEvaluations:
 *                       type: number
 *                     completionRate:
 *                       type: number
 *                     averageIndividualScore:
 *                       type: number
 *                       description: Average score across all completed individual evaluations
 */
router.get(
  "/:groupExamId/evaluation-status",
  asyncHandler(examController.getGroupEvaluationStatus)
);

/**
 * @swagger
 * /front-office/exam/group/{projectId}:
 *   post:
 *     summary: Find or create the group exam for a project
 *     description: Returns existing group exam or creates a new one using the owner's CorporateProject
 *     tags: [Exam - Individual Evaluation]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project
 *     responses:
 *       200:
 *         description: Existing group exam found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 exam:
 *                   type: object
 *                 created:
 *                   type: boolean
 *                   example: false
 *       201:
 *         description: Group exam created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 exam:
 *                   type: object
 *                 created:
 *                   type: boolean
 *                   example: true
 *       404:
 *         description: No owner CorporateProject found for this project
 */
router.post(
  "/group/:projectId",
  asyncHandler(examController.findOrCreateGroupExam)
);

/**
 * @swagger
 * /front-office/exam/{groupExamId}/recalculate:
 *   post:
 *     summary: Recalculate group exam score from individual exams
 *     description: Manually triggers recalculation of the group exam score as the average of all completed individual exams
 *     tags: [Exam - Individual Evaluation]
 *     parameters:
 *       - in: path
 *         name: groupExamId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the group exam
 *     responses:
 *       200:
 *         description: Group score recalculated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 exam:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     score:
 *                       type: number
 *                       description: New average score
 *       400:
 *         description: Invalid groupExamId format
 *       404:
 *         description: Group exam not found
 */
router.post(
  "/:groupExamId/recalculate",
  asyncHandler(examController.recalculateGroupScore)
);

module.exports = router;
