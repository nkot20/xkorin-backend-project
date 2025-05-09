const express = require("express");
const ProjectController = require("../../../controllers/project.controller");
const router = express.Router();
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const ProgramController = require("../../../controllers/program.controller");

// Schema for project creation
const projectCreateSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  activitySector: Joi.string().required(),
  location: Joi.object({
    city: Joi.array().items(Joi.string()),
    department: Joi.array().items(Joi.string()),
    region: Joi.array().items(Joi.string()),
    country: Joi.array().items(Joi.string()),
    installationSites: Joi.array().items(Joi.string()),
  }).required(),
  marketAvailability: Joi.object({
    local: Joi.boolean().default(false),
    departmental: Joi.boolean().default(false),
    regional: Joi.boolean().default(false),
    national: Joi.boolean().default(false),
    international: Joi.boolean().default(false),
  }),
  hasBusinessPlan: Joi.boolean().default(false),
  financingNeeds: Joi.number(),
});

// Schema for project update
const projectUpdateSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string(),
  activitySector: Joi.string(),
  location: Joi.object({
    city: Joi.array().items(Joi.string()),
    department: Joi.array().items(Joi.string()),
    region: Joi.array().items(Joi.string()),
    country: Joi.array().items(Joi.string()),
    installationSites: Joi.array().items(Joi.string()),
  }),
  marketAvailability: Joi.object({
    local: Joi.boolean(),
    departmental: Joi.boolean(),
    regional: Joi.boolean(),
    national: Joi.boolean(),
    international: Joi.boolean(),
  }),
  hasBusinessPlan: Joi.boolean(),
  financingNeeds: Joi.number(),
});

/**
 * @route POST /api/projects
 * @desc Create a new project
 * @access Private
 */
router.post(
  "/:usagerId",
  validateSchema(projectCreateSchema),
  asyncHandler(ProjectController.createProject)
);

/**
 * @route GET /api/projects
 * @desc Get all projects with pagination and filters
 * @access Private
 */
router.get("/", asyncHandler(ProjectController.getAllProjects));

/**
 * @route GET /api/projects/usager
 * @desc Get all projects for the current usager
 * @access Private
 */
router.get("/usager", asyncHandler(ProjectController.getUsagerProjects));

/**
 * @route GET /api/projects/usager/:usagerId
 * @desc Get all projects for a specific usager by ID
 * @access Private
 */
router.get(
  "/usager/:usagerId",
  asyncHandler(ProjectController.getProjectsByUsagerId)
);

/**
 * @route GET /api/projects/sector/:activitySectorId
 * @desc Get all projects by activity sector
 * @access Private
 */
router.get(
  "/sector/:activitySectorId",

  asyncHandler(ProjectController.getProjectsByActivitySector)
);

/**
 * @route GET /api/projects/:id
 * @desc Get a project by ID
 * @access Private
 */
router.get("/:id", asyncHandler(ProjectController.getProjectById));

/**
 * @route GET /api/projects/:id/evaluation
 * @desc Get evaluation data for a project
 * @access Private
 */
router.get(
  "/:id/details/assessment",
  asyncHandler(ProjectController.getProjectEvaluation)
);

/**
 * @route GET /api/projects/:id/programs
 * @desc Get programs associated with a project
 * @access Private
 */
router.get(
  "/:id/details/programs",
  asyncHandler(ProjectController.getProjectPrograms)
);

/**
 * @route GET /api/projects/:id/details
 * @desc Get project details with populated fields
 * @access Private
 */
router.get("/:id/details", asyncHandler(ProjectController.getProjectDetails));

/**
 * @route PUT /api/projects/:id
 * @desc Update a project
 * @access Private
 */
router.put(
  "/:id/:usagerId",
  validateSchema(projectUpdateSchema),
  asyncHandler(ProjectController.updateProject)
);

/**
 * @route DELETE /api/projects/:id
 * @desc Delete a project
 * @access Private
 */
router.delete("/:id", asyncHandler(ProjectController.deleteProject));

module.exports = router;
