const express = require("express");
const ProgramProjectController = require("../../../controllers/programProject.controller");
const router = express.Router();
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const resourceController = require("../../../controllers/resource.controller");

// Schema for program-project relationship creation
const programProjectCreateSchema = Joi.object({
  programId: Joi.string().required(),
  projectId: Joi.string().required(),
  initialIndex: Joi.object({
    examId: Joi.string(),
    score: Joi.number(),
  }).optional(),
  phases_status: Joi.array()
    .items(
      Joi.object({
        phaseId: Joi.string().required(),
        status: Joi.string()
          .valid("in progress", "completed", "failed")
          .default("in progress"),
        steps: Joi.array()
          .items(
            Joi.object({
              stepId: Joi.string().required(),
              status: Joi.string()
                .valid("in progress", "completed", "failed")
                .default("in progress"),
            })
          )
          .default([]),
      })
    )
    .default([]),
});

// Schema for program-project relationship update
const programProjectUpdateSchema = Joi.object({
  initialIndex: Joi.object({
    examId: Joi.string(),
    score: Joi.number(),
  }),
  auditedIndex: Joi.object({
    examId: Joi.string(),
    score: Joi.number(),
  }),
  lastIndex: Joi.object({
    examId: Joi.string(),
    score: Joi.number(),
  }),
  phases_status: Joi.array().items(
    Joi.object({
      phaseId: Joi.string().required(),
      status: Joi.string().valid("in progress", "completed", "failed"),
      steps: Joi.array().items(
        Joi.object({
          stepId: Joi.string().required(),
          status: Joi.string().valid("in progress", "completed", "failed"),
        })
      ),
    })
  ),
});

// Schema for index score update
const indexUpdateSchema = Joi.object({
  indexType: Joi.string()
    .valid("initialIndex", "auditedIndex", "lastIndex")
    .required(),
  examId: Joi.string().required(),
  score: Joi.number().required(),
});

// Schema for step creation
const stepCreateSchema = Joi.object({
  stepId: Joi.string().required(),
  status: Joi.string()
    .valid("pending", "in progress", "completed", "failed")
    .default("pending"),
});

// Schema for phase creation
const phaseCreateSchema = Joi.object({
  phaseId: Joi.string().required(),
  status: Joi.string()
    .valid("pending", "in progress", "completed", "failed")
    .default("pending"),
  steps: Joi.array().items(stepCreateSchema).default([]),
});

// Schema for phase create
const phaseAddSchema = Joi.object({
  phaseId: Joi.string().required(),
  status: Joi.string()
    .valid("pending", "in progress", "completed", "failed")
    .default("pending"),
  steps: Joi.array()
    .items(
      Joi.object({
        stepId: Joi.string().required(),
        status: Joi.string()
          .valid("pending", "in progress", "completed", "failed")
          .default("pending"),
      })
    )
    .default([]),
});

// Schema for phase status update
const phaseStatusUpdateSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "in progress", "completed", "failed")
    .required(),
});

// Schema for step status update
const stepStatusUpdateSchema = Joi.object({
  status: Joi.string()
    .valid("pending", "in progress", "completed", "failed")
    .required(),
});

/**
 * @route POST /api/program-projects
 * @desc Create a new program-project relationship
 * @access Private
 */
router.post(
  "/",
  validateSchema(programProjectCreateSchema),
  asyncHandler(ProgramProjectController.createProgramProject)
);

/**
 * @route GET /api/program-projects/:id
 * @desc Get a program-project relationship by ID
 * @access Private
 */
router.get(
  "/:id",
  asyncHandler(ProgramProjectController.getProgramProjectById)
);

/**
 * @route GET /api/program-projects/:id/details
 * @desc Get program-project relationship details with populated fields
 * @access Private
 */
router.get(
  "/:id/details",
  asyncHandler(ProgramProjectController.getProgramProjectDetails)
);

/**
 * @route GET /api/program-projects/program/:programId
 * @desc Get all program-project relationships for a specific program
 * @access Private
 */
router.get(
  "/program/:programId",
  asyncHandler(ProgramProjectController.getProgramProjectsByProgram)
);

/**
 * @route GET /api/program-projects/project/:projectId
 * @desc Get all program-project relationships for a specific project
 * @access Private
 */
router.get(
  "/project/:projectId",
  asyncHandler(ProgramProjectController.getProgramProjectsByProject)
);

/**
 * @route GET /api/program-projects/program/:programId/project/:projectId
 * @desc Get a program-project relationship by program and project IDs
 * @access Private
 */
router.get(
  "/program/:programId/project/:projectId",
  asyncHandler(ProgramProjectController.getProgramProjectByIds)
);

/**
 * @route PUT /api/program-projects/:id
 * @desc Update a program-project relationship
 * @access Private
 */
router.put(
  "/:id",
  validateSchema(programProjectUpdateSchema),
  asyncHandler(ProgramProjectController.updateProgramProject)
);

/**
 * @route DELETE /api/program-projects/:id
 * @desc Delete a program-project relationship
 * @access Private
 */
router.delete(
  "/:id",
  asyncHandler(ProgramProjectController.deleteProgramProject)
);

/**
 * @route PUT /api/program-projects/:id/index
 * @desc Update an index score for a program-project relationship
 * @access Private
 */
router.put(
  "/:id/index",
  validateSchema(indexUpdateSchema),
  asyncHandler(ProgramProjectController.updateIndex)
);

/**
 * @route POST /api/program-projects/program/:programId/project/:projectId/phase
 * @desc Add a phase to a program-project relationship
 * @access Private
 */
router.post(
  "/program/:programId/project/:projectId/phase",
  validateSchema(phaseAddSchema),
  asyncHandler(ProgramProjectController.addPhase)
);

/**
 * @route PUT /api/program-projects/program/:programId/project/:projectId/phase/:phaseId/status
 * @desc Update a phase status
 * @access Private
 */
router.put(
  "/program/:programId/project/:projectId/phase/:phaseId/status",
  validateSchema(phaseStatusUpdateSchema),
  asyncHandler(ProgramProjectController.updatePhaseStatus)
);

/**
 * @route PUT /api/program-projects/program/:programId/project/:projectId/phase/:phaseId/step/:stepId/status
 * @desc Update a step status
 * @access Private
 */
router.put(
  "/program/:programId/project/:projectId/phase/:phaseId/step/:stepId/status",
  validateSchema(stepStatusUpdateSchema),
  asyncHandler(ProgramProjectController.updateStepStatus)
);

/**
 * @route GET /usagers/:userOrganisationId/projects
 * @desc Get all projects for a specific user organisation with their indices
 * @access Private
 * @param {string} userOrganisationId - UserOrganisation ID
 * @returns {Array} Projects with their confidence indices
 * @swagger
 * /usagers/{userOrganisationId}/projects:
 *   get:
 *     summary: Get all projects for a user organisation with confidence indices
 *     description: Retrieves all projects associated with a specific UserOrganisation through CorporateProject links
 *     tags: [User Projects]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: The UserOrganisation ID
 *     responses:
 *       200:
 *         description: Successfully retrieved user projects with indices
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Project ID
 *                   date:
 *                     type: string
 *                     format: date-time
 *                     description: Project creation date or exam date
 *                   title:
 *                     type: string
 *                     description: Project title
 *                   description:
 *                     type: string
 *                     description: Project description
 *                   score:
 *                     type: integer
 *                     description: Project score
 *                   value:
 *                     type: number
 *                     description: Score value
 *                   category:
 *                     type: string
 *                     description: Project category based on score
 *                   status:
 *                     type: string
 *                     enum: [todo, in progress, completed]
 *                     description: Project status
 *                   exam:
 *                     type: object
 *                     nullable: true
 *                     description: Associated exam data
 *                     properties:
 *                       _id:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                       status:
 *                         type: string
 *                       completionRate:
 *                         type: number
 *                       lastQuestionAnswered:
 *                         type: number
 *                       totalQuestions:
 *                         type: number
 *                       type:
 *                         type: string
 *                       programId:
 *                         type: string
 *                       projectId:
 *                         type: string
 *                       usagerId:
 *                         type: string
 *                       audited:
 *                         type: boolean
 *       400:
 *         description: Bad request - User ID is required
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/userOrganisation/:userOrganisationId/projects",
  asyncHandler(
    ProgramProjectController.getUserProjectsWithIndices.bind(
      ProgramProjectController
    )
  )
);

/**
 * @route GET /userOrganisation/:userOrganisationId/programs
 * @desc Get all projects linked to a user organisation with their associated programs
 * @access Private
 * @param {string} userOrganisationId - UserOrganisation ID
 * @query {string} projectId - Optional project ID to filter results
 * @returns {Array} Projects with their associated program details
 * @swagger
 * /userOrganisation/{userOrganisationId}/programs:
 *   get:
 *     summary: List programs associated with the projects of a user organisation
 *     description: Retrieves every program attached to the projects that a UserOrganisation accesses through CorporateProject links.
 *     tags: [User Projects]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: The UserOrganisation identifier
 *       - in: query
 *         name: projectId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter the response to a single project
 *     responses:
 *       200:
 *         description: Successfully retrieved the projects with their related programs
 *       400:
 *         description: Bad request - invalid parameters supplied
 *       404:
 *         description: UserOrganisation or project not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/userOrganisation/:userOrganisationId/programs",
  asyncHandler(
    ProgramProjectController.getUserProjectPrograms.bind(
      ProgramProjectController
    )
  )
);

/**
 * @route GET /institution/ratio/allocated-needs/:programProjectId
 * @desc Get the ratio of allocated needs / estimated needs
 * @access Private
 */
router.get(
  "/institution/ratio/allocated-needs/:programProjectId",
  asyncHandler(resourceController.getAllocatedToEstimatedRatio)
);

/**
 * @route GET /institution/ratio/allocated-audited/:programProjectId
 * @desc Get the ratio of allocated needs / audited resources
 * @access Private
 */
router.get(
  "/institution/ratio/allocated-audited/:programProjectId",
  asyncHandler(resourceController.getAllocatedToAuditedRatio)
);

/**
 * @route GET /api/program-projects/program/:programId/activity-sectors
 * @desc Get the activity sectors statistics for a program
 * @access Private
 */
router.get(
  "/program/:programId/activity-sectors",
  asyncHandler(
    ProgramProjectController.getProgramActivitySectorsStats.bind(
      ProgramProjectController
    )
  )
);

module.exports = router;
