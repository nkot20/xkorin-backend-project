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
  currency: Joi.string().hex().length(24).required(),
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
  currency: Joi.string().hex().length(24),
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
 * @route POST /api/projects/:userOrganisationId
 * @desc Create a new project with UserOrganisation and automatically create CorporateProject
 * @access Private
 */
/**
 * @swagger
 * /front-office/project/{userOrganisationId}:
 *   post:
 *     summary: Create a new project for a user organization
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the UserOrganisation document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description, activitySector, location]
 *             properties:
 *               title:
 *                 type: string
 *                 description: Project title
 *               description:
 *                 type: string
 *                 description: Project description
 *               activitySector:
 *                 type: string
 *                 description: Activity sector ID
 *               location:
 *                 type: object
 *                 properties:
 *                   city:
 *                     type: array
 *                     items:
 *                       type: string
 *                   department:
 *                     type: array
 *                     items:
 *                       type: string
 *                   region:
 *                     type: array
 *                     items:
 *                       type: string
 *                   country:
 *                     type: array
 *                     items:
 *                       type: string
 *                   installationSites:
 *                     type: array
 *                     items:
 *                       type: string
 *               marketAvailability:
 *                 type: object
 *                 properties:
 *                   local:
 *                     type: boolean
 *                     default: false
 *                   departmental:
 *                     type: boolean
 *                     default: false
 *                   regional:
 *                     type: boolean
 *                     default: false
 *                   national:
 *                     type: boolean
 *                     default: false
 *                   international:
 *                     type: boolean
 *                     default: false
 *               hasBusinessPlan:
 *                 type: boolean
 *                 default: false
 *               financingNeeds:
 *                 type: number
 *                 description: Required financing amount
 *               currency:
 *                 type: string
 *                 description: Currency ID for the financing amount (Currency collection)
 *     responses:
 *       201:
 *         description: Project created successfully with CorporateProject link
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 project:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     activitySector:
 *                       type: string
 *                     location:
 *                       type: object
 *                     marketAvailability:
 *                       type: object
 *                     hasBusinessPlan:
 *                       type: boolean
 *                     financingNeeds:
 *                       type: number
 *                     currency:
 *                       type: string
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
 *                 userOrganisation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     organisation_id:
 *                       type: string
 *                     user_id:
 *                       type: string
 *                     role:
 *                       type: string
 *                     function:
 *                       type: string
 *       404:
 *         description: UserOrganisation not found
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:userOrganisationId",
  validateSchema(projectCreateSchema),
  asyncHandler(ProjectController.createProjectWithUserOrganisation)
);

/**
 * @route GET /api/projects
 * @desc Get all projects with pagination and filters
 * @access Private
 */
router.get("/", asyncHandler(ProjectController.getAllProjects));

/**
 * @route GET /api/projects/userOrganisation/:userOrganisationId
 * @desc Get all projects for a specific user organization
 * @access Private
 */
/**
 * @swagger
 * /front-office/project/userOrganisation/{userOrganisationId}:
 *   get:
 *     summary: Get all projects for a specific user organization
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the UserOrganisation document
 *     responses:
 *       200:
 *         description: List of projects for the user organization
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: number
 *                   description: Number of projects found
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       activitySector:
 *                         type: string
 *                       location:
 *                         type: object
 *                       marketAvailability:
 *                         type: object
 *                       hasBusinessPlan:
 *                         type: boolean
 *                       financingNeeds:
 *                         type: number
 *                       currency:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 userOrganisation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     organisation_id:
 *                       type: string
 *                     user_id:
 *                       type: string
 *                     role:
 *                       type: string
 *                     function:
 *                       type: string
 *       404:
 *         description: UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/userOrganisation/:userOrganisationId",
  asyncHandler(ProjectController.getProjectsByUserOrganisation)
);

/**
 * @route GET /api/projects/usager/:usagerId
 * @desc Get all projects for a specific usager by ID (LEGACY)
 * @access Private
 * @deprecated Use /organisation/:userOrganisationId instead
 */
router.get(
  "/legacy/usager/:usagerId",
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
 * @swagger
 * /front-office/project/{id}/details/assessment:
 *   get:
 *     summary: Get evaluation data for a project (group and individual)
 *     description: |
 *       Retrieves both group evaluation and individual evaluation data for a project.
 *       - **groupEvaluation**: Contains the evaluation data for the project group (owner's exam with parentExamId = null)
 *       - **individualEvaluation**: Contains the evaluation data for the authenticated user's individual exam (parentExamId pointing to group exam). Returns null if the user has no individual exam.
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project
 *       - in: query
 *         name: refresh
 *         required: false
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Set to 'true' to invalidate cache and fetch fresh data
 *     responses:
 *       200:
 *         description: Project evaluation data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 groupEvaluation:
 *                   type: object
 *                   description: Group evaluation data (from owner's exam)
 *                   properties:
 *                     index:
 *                       type: object
 *                       description: Global index value and category
 *                       properties:
 *                         available:
 *                           type: boolean
 *                         value:
 *                           type: number
 *                         category:
 *                           type: string
 *                         message:
 *                           type: string
 *                     evolution:
 *                       type: string
 *                       nullable: true
 *                       description: Evolution trend of the project
 *                     examStatus:
 *                       type: string
 *                       enum: [todo, in progress, completed, pending]
 *                       description: Status of the group exam
 *                     examId:
 *                       type: string
 *                       description: ID of the group exam
 *                     examDate:
 *                       type: string
 *                       format: date-time
 *                       description: Date of the group exam
 *                     currentCategory:
 *                       type: string
 *                       description: Current evaluation category
 *                     indexDifference:
 *                       type: object
 *                       nullable: true
 *                       description: Difference between current and previous exam
 *                       properties:
 *                         absoluteDifference:
 *                           type: number
 *                         percentageDifference:
 *                           type: number
 *                         previousIndexValue:
 *                           type: number
 *                         previousExamId:
 *                           type: string
 *                         previousExamDate:
 *                           type: string
 *                           format: date-time
 *                     score:
 *                       type: number
 *                       description: Average score of all individual evaluations
 *                     corporateProject:
 *                       type: object
 *                       description: Information about the owner's corporate project
 *                       properties:
 *                         id:
 *                           type: string
 *                           description: CorporateProject ID
 *                         userOrganisation:
 *                           type: object
 *                           description: User organization details
 *                           properties:
 *                             _id:
 *                               type: string
 *                             user_id:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                 name:
 *                                   type: string
 *                                 email:
 *                                   type: string
 *                             organisation_id:
 *                               type: string
 *                         isOwner:
 *                           type: boolean
 *                           description: Always true for group evaluation
 *                           example: true
 *                 individualEvaluation:
 *                   type: object
 *                   nullable: true
 *                   description: Individual evaluation data for the authenticated user (null if no individual exam exists)
 *                   properties:
 *                     index:
 *                       type: object
 *                       description: Global index value and category
 *                     evolution:
 *                       type: string
 *                       nullable: true
 *                       description: Evolution trend
 *                     examStatus:
 *                       type: string
 *                       enum: [todo, in progress, completed, pending]
 *                       description: Status of the individual exam
 *                     examId:
 *                       type: string
 *                       description: ID of the individual exam
 *                     examDate:
 *                       type: string
 *                       format: date-time
 *                       description: Date of the individual exam
 *                     currentCategory:
 *                       type: string
 *                       description: Current evaluation category
 *                     indexDifference:
 *                       type: object
 *                       nullable: true
 *                       description: Difference between current and previous exam
 *                     score:
 *                       type: number
 *                       description: Individual score for this user
 *                     corporateProject:
 *                       type: object
 *                       description: Information about the user's corporate project
 *                       properties:
 *                         id:
 *                           type: string
 *                           description: CorporateProject ID
 *                         userOrganisation:
 *                           type: object
 *                           description: User organization details
 *                         isOwner:
 *                           type: boolean
 *                           description: Whether the user is the owner
 *       404:
 *         description: Project or owner CorporateProject not found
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
 *                   example: Project owner not found
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                 message:
 *                   type: string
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
 * @route PUT /api/projects/:id/userOrganisation/:userOrganisationId
 * @desc Update a project using UserOrganisation
 * @access Private
 */
/**
 * @swagger
 * /front-office/project/{id}/userOrganisation/{userOrganisationId}:
 *   put:
 *     summary: Update a project for a user organization
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project to update
 *       - in: path
 *         name: userOrganisationId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the UserOrganisation document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Project title
 *               description:
 *                 type: string
 *                 description: Project description
 *               activitySector:
 *                 type: string
 *                 description: Activity sector ID
 *               location:
 *                 type: object
 *                 properties:
 *                   city:
 *                     type: array
 *                     items:
 *                       type: string
 *                   department:
 *                     type: array
 *                     items:
 *                       type: string
 *                   region:
 *                     type: array
 *                     items:
 *                       type: string
 *                   country:
 *                     type: array
 *                     items:
 *                       type: string
 *                   installationSites:
 *                     type: array
 *                     items:
 *                       type: string
 *               marketAvailability:
 *                 type: object
 *                 properties:
 *                   local:
 *                     type: boolean
 *                   departmental:
 *                     type: boolean
 *                   regional:
 *                     type: boolean
 *                   national:
 *                     type: boolean
 *                   international:
 *                     type: boolean
 *               hasBusinessPlan:
 *                 type: boolean
 *               financingNeeds:
 *                 type: number
 *                 description: Required financing amount
 *               currency:
 *                 type: string
 *                 description: Currency ID for the financing amount (Currency collection)
 *     responses:
 *       200:
 *         description: Project updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 project:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     activitySector:
 *                       type: string
 *                     location:
 *                       type: object
 *                     marketAvailability:
 *                       type: object
 *                     hasBusinessPlan:
 *                       type: boolean
 *                     financingNeeds:
 *                       type: number
 *                     currency:
 *                       type: string
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                 userOrganisation:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     organisation_id:
 *                       type: string
 *                     user_id:
 *                       type: string
 *                     role:
 *                       type: string
 *                     function:
 *                       type: string
 *       400:
 *         description: Invalid request data
 *       403:
 *         description: Not authorized to update this project
 *       404:
 *         description: Project or UserOrganisation not found
 *       500:
 *         description: Internal server error
 */
router.put(
  "/:id/userOrganisation/:userOrganisationId",
  validateSchema(projectUpdateSchema),
  asyncHandler(ProjectController.updateProjectWithUserOrganisation)
);

/**
 * @route DELETE /api/projects/:id
 * @desc Delete a project
 * @access Private
 */
/**
 * @swagger
 * /front-office/project/{id}:
 *   delete:
 *     summary: Delete a project by ID
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project to delete
 *     responses:
 *       204:
 *         description: Project deleted successfully (no content)
 *       404:
 *         description: Project not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", asyncHandler(ProjectController.deleteProject));

/**
 * @swagger
 * /front-office/project/{projectId}/team:
 *   get:
 *     summary: Get project team members
 *     description: Retrieves all team members for a specific project via CorporateProject relationships
 *     tags: [Project]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Project ID
 *     responses:
 *       200:
 *         description: Project team members retrieved successfully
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
 *                     projectId:
 *                       type: string
 *                     totalMembers:
 *                       type: number
 *                     members:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           userId:
 *                             type: string
 *                           name:
 *                             type: string
 *                           email:
 *                             type: string
 *                           userType:
 *                             type: string
 *                           status:
 *                             type: string
 *                           isValided:
 *                             type: boolean
 *                           role:
 *                             type: string
 *                             description: User role in organization (admin/member)
 *                           function:
 *                             type: string
 *                           isOwner:
 *                             type: boolean
 *                             description: Whether the user is the project owner/leader
 *                           organizationId:
 *                             type: string
 *                           organizationName:
 *                             type: string
 *                           userOrganisationId:
 *                             type: string
 *                           corporateProjectId:
 *                             type: string
 *       400:
 *         description: Invalid project ID format
 *       404:
 *         description: No team members found for this project
 *       500:
 *         description: Internal server error
 */
router.get("/:projectId/team", asyncHandler(ProjectController.getProjectTeam));

module.exports = router;
