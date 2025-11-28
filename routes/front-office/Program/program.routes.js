const Joi = require("joi");
const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const programService = require("../../../services/ProgramService");
const logger = require("../../../logger");
const validateSchema = require("../../../middlewares/validationSchema");
const ProgramController = require("../../../controllers/program.controller");
const PhaseTransitionController = require("../../../controllers/phase-transition.controller");
const { uploadProgramImages } = require("../../../middlewares/upload");
const candidaterController = require("../../../controllers/candidater.controller.js");
const mongoose = require("mongoose");
const {
  autoUpdateProgramStatuses,
  autoUpdateAllPrograms,
} = require("../../../middlewares/autoUpdateProgramStatuses");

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
 * @swagger
 * /front-office/program/open-programs:
 *   get:
 *     summary: Obtenir tous les programmes ouverts
 *     description: Récupère la liste de tous les programmes ayant le statut "open" et dont les candidatures sont actuellement ouvertes. Les statuts des programmes sont automatiquement mis à jour avant la récupération. Retourne un tableau vide si aucun programme n'est ouvert.
 *     tags: [Program (Front Office)]
 *     responses:
 *       200:
 *         description: Liste des programmes ouverts récupérée avec succès (peut être vide)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: ID du programme
 *                   name:
 *                     type: string
 *                     description: Nom du programme
 *                   acronym:
 *                     type: string
 *                     description: Acronyme du programme
 *                   category:
 *                     type: string
 *                     description: Catégorie du programme
 *                   description:
 *                     type: string
 *                     description: Description du programme
 *                   status:
 *                     type: string
 *                     description: Statut du programme
 *                   applicationStartDate:
 *                     type: string
 *                     format: date-time
 *                     description: Date de début des candidatures
 *                   applicationEndDate:
 *                     type: string
 *                     format: date-time
 *                     description: Date de fin des candidatures
 *                   isApplicationOpen:
 *                     type: boolean
 *                     description: Indique si les candidatures sont actuellement ouvertes
 *                   logoProgram:
 *                     type: string
 *                     description: URL du logo du programme
 *             examples:
 *               withPrograms:
 *                 summary: Programmes trouvés
 *                 value:
 *                   - _id: "507f1f77bcf86cd799439011"
 *                     name: "Programme d'entrepreneuriat"
 *                     acronym: "PENTREPREN"
 *                     status: "open"
 *                     isApplicationOpen: true
 *                     applicationEndDate: "2025-12-31T23:59:59.999Z"
 *               empty:
 *                 summary: Aucun programme ouvert
 *                 value: []
 *       500:
 *         description: Erreur serveur interne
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
 *                   example: "SERVER_INTERNAL_ERROR"
 *                 message:
 *                   type: string
 *                   example: "Failed to get programs open"
 */
// Auto-update program statuses when fetching open programs
router.get(
  "/open-programs",
  autoUpdateAllPrograms(),
  asyncHandler(ProgramController.getOpenPrograms)
);

/**
 * @swagger
 * /front-office/program/details/{id}:
 *   get:
 *     summary: Obtenir les détails complets d'un programme
 *     description: Récupère tous les détails d'un programme avec critères d'éligibilité, critères d'évaluation, phases, étapes et parties prenantes
 *     tags: [Program Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID MongoDB du programme
 *     responses:
 *       200:
 *         description: Détails complets du programme récupérés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 program:
 *                   type: object
 *                 institution:
 *                   type: object
 *                 eligibilityCriteria:
 *                   type: object
 *                 assessmentCriteria:
 *                   type: object
 *                 programSteps:
 *                   type: object
 *                 stakeholders:
 *                   type: object
 *                 imprints:
 *                   type: array
 *                 metadata:
 *                   type: object
 *       404:
 *         description: Programme non trouvé
 *       500:
 *         description: Erreur serveur interne
 */
// Auto-update program status when fetching details (BLOCKING mode for fresh data)
router.get(
  "/details/:id",
  autoUpdateProgramStatuses({ blocking: true }),
  asyncHandler(ProgramController.getProgramDetails)
);

/**
 * @route GET /phase-transitions/check-all-consistency
 * @desc Check step status consistency for ALL active programs (bulk diagnose)
 * @access Admin
 */
router.get(
  "/phase-transitions/check-all-consistency",
  PhaseTransitionController.checkAllProgramsConsistency
);

/**
 * @route POST /phase-transitions/fix-all-inconsistencies
 * @desc Fix step status inconsistencies for ALL active programs (bulk fix)
 * @access Admin
 */
router.post(
  "/phase-transitions/fix-all-inconsistencies",
  PhaseTransitionController.fixAllProgramsInconsistencies
);

/**
 * @route GET /:programId/phase-transitions/check-consistency
 * @desc Check step status consistency for a program (diagnose issues)
 * @access Admin
 * @param {string} programId - The ID of the program
 */
router.get(
  "/:programId/phase-transitions/check-consistency",
  PhaseTransitionController.checkStepStatusConsistency
);

/**
 * @route POST /:programId/phase-transitions/fix-inconsistencies
 * @desc Fix step status inconsistencies for a program
 * @access Admin
 * @param {string} programId - The ID of the program
 */
router.post(
  "/:programId/phase-transitions/fix-inconsistencies",
  PhaseTransitionController.fixStepStatusInconsistencies
);

/**
 * @route POST /:programId/phase-transitions/trigger-automatic
 * @desc Trigger automatic phase/step transitions for a specific program
 * @access Admin
 * @param {string} programId - The ID of the program
 */
router.post(
  "/:programId/phase-transitions/trigger-automatic",
  PhaseTransitionController.triggerAutomaticTransitions
);

/**
 * @route POST /phase-transitions/trigger-all-automatic
 * @desc Trigger automatic transitions for all active programs
 * @access Admin
 */
router.post(
  "/phase-transitions/trigger-all-automatic",
  PhaseTransitionController.triggerAllAutomaticTransitions
);

/**
 * @route POST /:programId/projects/:projectId/phase-transitions/to-preselection
 * @desc Transition a project to preselection phase
 * @access Admin
 */
router.post(
  "/:programId/projects/:projectId/phase-transitions/to-preselection",
  PhaseTransitionController.transitionToPreselectionPhase
);

/**
 * @route POST /:programId/projects/:projectId/phase-transitions/to-selection
 * @desc Transition a project to selection step
 * @access Admin
 */
router.post(
  "/:programId/projects/:projectId/phase-transitions/to-selection",
  PhaseTransitionController.transitionToSelectionStep
);

/**
 * @route GET /:programId/phase-transitions/preselected-candidates
 * @desc Get preselected candidates for a program
 * @access Admin
 */
router.get(
  "/:programId/phase-transitions/preselected-candidates",
  PhaseTransitionController.getPreselectedCandidates
);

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
// Auto-update all active programs when fetching list
router.get(
  "/",
  autoUpdateAllPrograms(),
  asyncHandler(ProgramController.getAll)
);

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
router.post(
  "/:programId/candidater/:userId",
  asyncHandler(candidaterController)
);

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
 * @swagger
 * /front-office/program/user-organisation/{userOrganisationId}/programs:
 *   get:
 *     summary: List programs associated with a UserOrganisation
 *     description: Retrieve all programs where the UserOrganisation participates as a stakeholder through Prog_Int_Actors
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the UserOrganisation
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search query to filter programs by name, acronym, or description
 *       - in: query
 *         name: order
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sorting order
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Field to sort by
 *     responses:
 *       200:
 *         description: Programs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 programs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       acronym:
 *                         type: string
 *                       description:
 *                         type: string
 *                       status:
 *                         type: string
 *                       startDate:
 *                         type: string
 *                         format: date
 *                       endDate:
 *                         type: string
 *                         format: date
 *                       targetInstitution:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalDocs:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPrevPage:
 *                       type: boolean
 *                     limit:
 *                       type: integer
 *                     nextPage:
 *                       type: integer
 *                     prevPage:
 *                       type: integer
 *       400:
 *         description: Invalid UserOrganisation ID format
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user-organisation/:userOrganisationId/programs",
  autoUpdateAllPrograms(),
  asyncHandler(ProgramController.listProgramsByUserOrganisation)
);

/**
 * @swagger
 * /front-office/program/user-organisation/{userOrganisationId}/programs/all:
 *   get:
 *     summary: List all programs associated with a UserOrganisation
 *     description: Retrieve every program linked to the UserOrganisation through Prog_Int_Actors without filtering on program status.
 *     tags: [Program (Front Office)]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the UserOrganisation
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search query to filter programs by name, acronym, or description
 *       - in: query
 *         name: order
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sorting order
 *       - in: query
 *         name: sort
 *         required: false
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Field to sort by
 *     responses:
 *       200:
 *         description: Programs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 programs:
 *                   type: array
 *                   items:
 *                     $ref: "#/components/schemas/Program"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalDocs:
 *                       type: integer
 *                     hasNextPage:
 *                       type: boolean
 *                     hasPrevPage:
 *                       type: boolean
 *                     limit:
 *                       type: integer
 *                     nextPage:
 *                       type: integer
 *                     prevPage:
 *                       type: integer
 *       400:
 *         description: Invalid UserOrganisation ID format
 *       500:
 *         description: Internal server error
 */
router.get(
  "/user-organisation/:userOrganisationId/programs/all",
  asyncHandler(ProgramController.listAllProgramsByUserOrganisation)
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
 * /front-office/program/{programId}/candidatures/userOrganisation/{userOrganisationId}:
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
 *         description: List of candidatures including project financing needs and program step status
 */

router.get(
  "/application/userOrganisation/:userOrganisationId",
  asyncHandler(ProgramController.getAllUserCandidatures)
);

/**
 * @route GET /debug/user/:userId/organizations
 * @desc Debug route to check user organizations and projects
 * @access Private
 */
router.get(
  "/debug/user/:userId/organizations",
  asyncHandler(async (req, res) => {
    try {
      const { userId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID format",
        });
      }

      // Get user organizations
      const userOrgs = await UserOrganizationRepository.findByUser(userId);

      if (!userOrgs || userOrgs.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No organizations found for this user",
          organizations: [],
          projects: [],
          programProjects: [],
        });
      }

      const orgIds = userOrgs.map((uo) => uo.organisation_id);

      // Get projects linked to these organizations
      const corpLinks = await CorporateProject.find({
        corporateId: { $in: orgIds },
      }).lean();

      const projectIds = [
        ...new Set(
          corpLinks
            .flatMap((cp) =>
              Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]
            )
            .filter((id) => id)
        ),
      ];

      // Get program projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      }).lean();

      res.status(200).json({
        success: true,
        userId,
        organizations: userOrgs,
        organizationIds: orgIds,
        corporateLinks: corpLinks,
        projectIds,
        programProjects: programProjects.length,
        data: {
          userOrgs,
          corpLinks,
          projectIds,
          programProjects,
        },
      });
    } catch (error) {
      logger.error("Debug error:", error);
      res.status(500).json({
        success: false,
        message: "Debug error",
        error: error.message,
      });
    }
  })
);

/**
 * @route GET /debug/program-project/:programProjectId/steps
 * @desc Debug route to check ProgramProjectStep data for a specific program project
 * @access Private
 */
router.get(
  "/debug/program-project/:programProjectId/steps",
  asyncHandler(async (req, res) => {
    try {
      const { programProjectId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(programProjectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid program project ID format",
        });
      }

      const ProgramProjectStep = require("../../models/ProgramProjectStep");

      // Get all steps for this program project
      const steps = await ProgramProjectStep.find({
        programProjectId: programProjectId,
      })
        .populate({
          path: "stepId",
          select: "name description number",
          populate: {
            path: "phaseId",
            select: "name phaseNumber",
          },
        })
        .sort({ createdAt: 1 });

      // Get current active step
      const currentStep = await ProgramProjectStep.findOne({
        programProjectId: programProjectId,
        status: { $in: ["pending_action", "pending_review", "completed"] },
      })
        .populate({
          path: "stepId",
          select: "name description number",
          populate: {
            path: "phaseId",
            select: "name phaseNumber",
          },
        })
        .sort({ createdAt: 1 });

      res.status(200).json({
        success: true,
        programProjectId,
        totalSteps: steps.length,
        currentStep: currentStep,
        allSteps: steps,
        stepStatuses: steps.map((step) => ({
          stepId: step.stepId._id,
          stepName: step.stepId.name,
          status: step.status,
          phaseName: step.stepId.phaseId.name,
          phaseNumber: step.stepId.phaseId.phaseNumber,
        })),
      });
    } catch (error) {
      logger.error("Debug steps error:", error);
      res.status(500).json({
        success: false,
        message: "Debug steps error",
        error: error.message,
      });
    }
  })
);

/**
 * @swagger
 * /program/application/{programProjectId}/detail:
 *   get:
 *     summary: Get detailed information about a specific application (candidature)
 *     description: Retrieve comprehensive details about a candidature including program info, project details, phases, steps, and actions
 *     tags: [Program Applications]
 *     parameters:
 *       - in: path
 *         name: programProjectId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the program-project relationship (candidature ID)
 *     responses:
 *       200:
 *         description: Candidature details retrieved successfully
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
 *                     programProject:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         programId:
 *                           type: string
 *                         projectId:
 *                           type: string
 *                         phases_status:
 *                           type: array
 *                           items:
 *                             type: object
 *                     program:
 *                       $ref: '#/components/schemas/Program'
 *                     project:
 *                       $ref: '#/components/schemas/Project'
 *                     phases:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           phaseId:
 *                             type: string
 *                           phaseName:
 *                             type: string
 *                           description:
 *                             type: string
 *                           userStatus:
 *                             type: string
 *                             enum: [locked, pending_action, pending_review, completed, rejected]
 *                           steps:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 id:
 *                                   type: string
 *                                 stepId:
 *                                   type: string
 *                                 stepName:
 *                                   type: string
 *                                 description:
 *                                   type: string
 *                                 userStatus:
 *                                   type: string
 *                                   enum: [locked, pending_action, pending_review, completed, rejected]
 *                                 actions:
 *                                   type: array
 *                                   items:
 *                                     $ref: '#/components/schemas/Action'
 *       404:
 *         description: Candidature not found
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
 *                   example: "Candidature not found"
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
 *                 message:
 *                   type: string
 *                   example: "An error occurred while retrieving candidature details"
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
