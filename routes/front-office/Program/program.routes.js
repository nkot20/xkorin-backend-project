const Joi = require("joi");
const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const programService = require("../../../services/ProgramService");
const logger = require("../../../logger");
const validateSchema = require("../../../middlewares/validationSchema");
const ProgramController = require("../../../controllers/program.controller");
const { uploadProgramImages } = require("../../../middlewares/upload");
const candidaterController = require("../../../controllers/candidater.controller.js");
const mongoose = require("mongoose");

// Note: logoProgram and coordinatorSignature are handled by multer and not by Joi
// By default, all fields not specified in the schema are allowed (but ignored by Joi)
const programCreateSchema = Joi.object({
  name: Joi.string().trim().min(3).max(255).required(),
  targetInstitutionId: Joi.string().length(24),
  numberOfParticipants: Joi.number().integer().min(1),
  amount: Joi.number().positive(),
  status: Joi.string(),
  aim: Joi.string().required(),
  acronym: Joi.string().trim().uppercase().min(2).max(10),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().greater(Joi.ref("startDate")),
  coordinatorName: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().max(500),
  generalObjectives: Joi.string().trim().required(),
  specificObjectives: Joi.string().trim(),
  imprintIds: Joi.array().items(Joi.string().length(24)).unique().required(),
});

const programUpdateSchema = Joi.object({
  _id: Joi.string(),
  name: Joi.string(),
  institutionId: Joi.string(),
  targetInstitutionId: Joi.string(),
  numberOfParticipants: Joi.number(),
  amount: Joi.number(),
  status: Joi.string(),
  aim: Joi.string(),
  acronym: Joi.string().trim().uppercase().min(2).max(10),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
  coordinatorName: Joi.string().trim().min(3).max(100),
  description: Joi.string().trim().max(500),
  generalObjectives: Joi.string().trim(),
  specificObjectives: Joi.string().trim(),
  imprintIds: Joi.array().items(Joi.string().length(24)).unique(),
});

/**
 * @route POST /create
 * @desc Create a new program
 * @access Public
 * @param {string} name - The name of the program
 * @param {string} institutionId - The ID of the institution
 * @param {string} targetInstitutionId - The ID of the target institution
 * @param {file} logoProgram - The logo of the program (optional)
 * @param {file} coordinatorSignature - The signature of the coordinator (optional)
 */
router.post(
  "/create/:institutionId",
  uploadProgramImages,
  validateSchema(programCreateSchema),
  asyncHandler(ProgramController.create)
);

/**
 * @route PATCH /update/:id
 * @desc Update an existing program
 * @access Public
 * @param {string} id - The ID of the program to update
 * @param {Object} body - The data to update the program with
 * @param {file} logoProgram - The logo of the program (optional)
 * @param {file} coordinatorSignature - The signature of the coordinator (optional)
 */
router.patch(
  "/update/:id",
  uploadProgramImages,
  validateSchema(programUpdateSchema),
  asyncHandler(ProgramController.update)
);

/**
 * @route GET /:institutionId/no-pagination/
 * @desc List programs by institution without pagination
 * @access Public
 * @param {string} institutionId - The ID of the institution
 */
router.get(
  "/:institutionId/no-pagination/",
  asyncHandler(ProgramController.listWithoutPagination)
);

/**
 * @route GET /open-programs
 * @desc Get all open programs with specific information
 * @access Public
 */
router.get("/open-programs", asyncHandler(ProgramController.getOpenPrograms));

/**
 * @route GET /api/programs/details/:id
 * @desc Get complete program details by ID including eligibility criteria, assessment criteria and phases
 * @access Public
 * @param {string} id - The ID of the program
 */
router.get("/details/:id", asyncHandler(ProgramController.getProgramDetails));

/**
 * @route GET /:institutionId
 * @desc List programs by institution with pagination
 * @access Public
 * @param {string} institutionId - The ID of the institution
 * @param {number} [page=1] - The page number for pagination
 * @param {number} [limit=10] - The number of items per page
 * @param {string} [search=''] - Search query
 * @param {string} [order='asc'] - Sorting order
 * @param {string} [sort='createdAt'] - Field to sort by
 */

router.get(
  "/:institutionId",
  asyncHandler(ProgramController.listProgramsByInstitution)
);

/**
 * @route DELETE /delete/:id
 * @desc Delete a program
 * @access Public
 * @param {string} id - The ID of the program to delete
 */
router.delete("/:id", asyncHandler(ProgramController.deleteProgram));

/**
 * @route PATCH /archived/:id
 * @desc Archive a program
 * @access Public
 * @param {string} id - The ID of the program to archive
 */
router.patch("/archived/:id", asyncHandler(ProgramController.archive));
/**
 * @route GET /
 * @desc Get all programs
 * @access Public
 */
router.get("/", asyncHandler(ProgramController.getAll));

//newwww
router.get(
  "/:programId/average",
  asyncHandler(ProgramController.getProgramPopulationAverage)
),
  router.get(
    "/:programId/user/:examId/index",
    asyncHandler(ProgramController.getProgramUserIndex)
  ),
  router.get(
    "/user/:userId/programs",
    asyncHandler(ProgramController.getUserPrograms)
  ),
  //done
  router.get(
    "/stats/status-counts",
    asyncHandler(ProgramController.countProgramsByStatus)
  ),
  // router.get(
  //   "/affiliatedProgramsByUsagerId/:usagerId",
  //   asyncHandler(ProgramController.getProgramsAffiliatedByUsagerId)
  // );
  // New alias using userId (UserOrganisation-based)
  router.get(
    "/affiliatedProgramsByUserId/:userId",
    asyncHandler(ProgramController.getProgramsAffiliatedByUsagerId)
  );

/**
 * @swagger
 * tags:
 *   name: Program (Front Office)
 *   description: Program related endpoints (front-office)
 */

/**
 * @swagger
 * /front-office/program/affiliatedProgramsByUserId/{userId}:
 *   get:
 *     summary: List programs affiliated to a user
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Grouped programs by status
 */

/**
 * @route POST /:programId/candidater
 * @desc Apply to a program with a project
 * @access Public
 * @param {string} programId - The ID of the program
 * @param {string} userId - The ID of the user applying
 * @param {Object} body - Project ID and form data
 */
router.post(
  "/:programId/candidater/:userId",
  asyncHandler(candidaterController)
);

// New alias using userId

/**
 * @route GET /participants/:id
 * @desc List programs by institution with pagination
 * @access Public
 * @param {string} institutionId - The ID of the institution
 * @param {number} [page=1] - The page number for pagination
 * @param {number} [limit=10] - The number of items per page
 * @param {string} [search=''] - Search query
 * @param {string} [order='asc'] - Sorting order
 * @param {string} [sort='createdAt'] - Field to sort by
 */
router.get(
  "/participants/list/:id",
  asyncHandler(async (req, res) => {
    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      search: req.query.search || "",
      sortDirection: req.query.order === "asc" ? -1 : 1,
      sortBy: req.query.sort || "createdAt",
    };
    const response = await programService.getDetails(req.params.id, options);
    const pagination = {
      hasNextPage: response.pagination.hasNextPage,
      hasPrevPage: response.pagination.hasPrevPage,
      limit: response.pagination.limit,
      nextPage: response.pagination.nextPage,
      page: response.pagination.page - 1,
      pagingCounter: response.pagination.pagingCounter,
      prevPage: response.pagination.prevPage,
      totalDocs: response.pagination.totalDocs,
      totalPages: response.pagination.totalPages,
    };
    res
      .status(200)
      .send({ participants: response.participantsWithCompany, pagination });
  })
);

/**
 * @route GET /programs/:programId/eligibility-criteria
 * @desc Get eligibility criteria for a program
 * @access Public
 * @param {string} programId - The ID of the program
 */
/**
 * @swagger
 * /front-office/program/{programId}/eligibility-criteria:
 *   get:
 *     summary: Get eligibility criteria for a program
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the program
 *       - in: query
 *         name: userId
 *         required: false
 *         schema:
 *           type: string
 *         description: Optional user identifier for future prefill use
 *     responses:
 *       200:
 *         description: Eligibility criteria retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 criteria:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/EligibilityCriterion"
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalCriteria:
 *                       type: integer
 *                       example: 3
 *                     activeCriteria:
 *                       type: integer
 *                       example: 3
 *                     applicantCriteria:
 *                       type: integer
 *                       example: 2
 *                     projectCriteria:
 *                       type: integer
 *                       example: 1
 *       404:
 *         description: Program not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:programId/eligibility-criteria",
  asyncHandler(ProgramController.getEligibilityCriteria)
);

/**
 * @route GET /programs/:programId/phases
 * @desc Get all phases and steps of a program
 * @access Public
 * @param {string} programId - The ID of the program
 */
router.get(
  "/:programId/phases",
  asyncHandler(ProgramController.getProgramPhases)
);

/**
 * @route GET /:institutionId/with-pagination
 * @desc List programs by institution with pagination and participant count
 * @access Public
 * @param {string} institutionId - The ID of the institution
 * @param {number} [page=1] - The page number for pagination
 * @param {number} [limit=10] - The number of items per page
 * @param {string} [search=''] - Search query
 * @param {string} [order='asc'] - Sorting order
 * @param {string} [sort='createdAt'] - Field to sort by
 */
router.get(
  "/:institutionId/with-pagination",
  asyncHandler(ProgramController.listProgramsWithParticipantCount)
);

// router.get(
//   "/:programId/candidatures/:usagerId",
//   asyncHandler(ProgramController.getUserCandidatures)
// );
// New alias using userId
router.get(
  "/:programId/candidatures/user/:userId",
  asyncHandler(ProgramController.getUserCandidatures)
);

/**
 * @swagger
 * /front-office/program/{programId}/candidatures/user/{userId}:
 *   get:
 *     summary: List candidatures of a user for a program
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of candidatures
 */

// router.get(
//   "/application/:usagerId",
//   asyncHandler(ProgramController.getAllUserCandidatures)
// );
// New alias using userId
router.get(
  "/application/user/:userId",
  asyncHandler(ProgramController.getAllUserCandidatures)
);

/**
 * @swagger
 * /front-office/program/application/user/{userId}:
 *   get:
 *     summary: List all candidatures of a user across programs
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of candidatures
 */

/**
 * @route GET /application/:programProjectId/detail
 * @desc Get detailed information about a specific application including program, project, and phase information
 * @access Public
 * @param {string} programProjectId - The ID of the program-project relationship (candidature)
 */
router.get(
  "/application/:programProjectId/detail",
  asyncHandler(ProgramController.getCandidatureDetail)
);

/**
 * @route GET /:programId/demographic-stats
 * @desc Get demographic statistics for a program
 * @param {string} programId - The ID of the program
 */
router.get(
  "/:programId/demographic-stats",
  asyncHandler(ProgramController.getProgramDemographicStats)
);

/**
 * @route GET /:programId/participants-stats
 * @desc Retrieves participant statistics by phase and stage for a program
 * @access Private
 * @param {string} programId - Program ID
 */
router.get(
  "/:programId/participants-stats",
  asyncHandler(ProgramController.getProgramParticipantsByPhaseAndStep)
);

/**
 * @route GET /:programId/phases-with-steps
 * @desc Get all phases with their steps and statuses for a given program
 * @access Private
 * @param {string} programId - Program ID
 */
router.get(
  "/:programId/phases-with-steps",
  asyncHandler(ProgramController.getProgramPhasesWithStepsAndStatuses)
);

// router.get(
//   "/:programId/user/:usagerId/important-variables",
//   asyncHandler(ProgramController.getImportantVariables)
// );
// New alias using userId
router.get(
  "/:programId/user/:userId/important-variables",
  asyncHandler(ProgramController.getImportantVariables)
);

/**
 * @swagger
 * /front-office/program/{programId}/user/{userId}/important-variables:
 *   get:
 *     summary: Get important variables for a user in a program
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Important variables grouped by imprint and dimension
 */

/**
 * @route GET /:programId/demographic-stats
 * @desc Get demographic statistics for a program
 * @param {string} programId - The ID of the program
 */
router.get(
  "/:programId/demographic-stats",
  asyncHandler(ProgramController.getProgramDemographicStats)
);

/**
 * @route GET /:programId/participants-stats
 * @desc Retrieves participant statistics by phase and stage for a program
 * @access Private
 * @param {string} programId - Program ID
 */
router.get(
  "/:programId/participants-stats",
  asyncHandler(ProgramController.getProgramParticipantsByPhaseAndStep)
);

/**
 * @route GET /:programId/phases-with-steps
 * @desc Get all phases with their steps and statuses for a given program
 * @access Private
 * @param {string} programId - Program ID
 */
router.get(
  "/:programId/phases-with-steps",
  asyncHandler(ProgramController.getProgramPhasesWithStepsAndStatuses)
);

module.exports = router;
