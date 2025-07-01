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
 * @route GET /usagers/:usagerId/projects
 * @desc Get all projects for a specific user with their indices
 * @access Private
 * @param {string} usagerId - User ID
 * @returns {Array} Projects with their confidence indices
 */
router.get(
  "/usagers/:usagerId/projects",
  asyncHandler(
    ProgramProjectController.getUserProjectsWithIndices.bind(
      ProgramProjectController
    )
  )
);

/**
 * @route GET /usagers/:usagerId/programs
 * @desc Get all projects of a user with their associated programs
 * @access Private
 * @param {string} usagerId - User ID
 * @query {string} projectId - Optional project ID to filter results
 * @returns {Array} Projects with their associated program details
 */
router.get(
  "/usagers/:usagerId/programs",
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
