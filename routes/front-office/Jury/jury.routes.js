const express = require("express");
const router = express.Router();
const JuryController = require("../../../controllers/jury.controller");
const Joi = require("joi");
const { JuryRoles } = require("../../../models/Jury");

// Validation schemas
const addJuryMemberSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  mobile_no: Joi.string().allow("", null),
  areaOfExpertise: Joi.string().max(255).allow("", null),
  companyName: Joi.string().max(255).allow("", null),
  roles: Joi.array()
    .items(Joi.string().valid(...Object.values(JuryRoles)))
    .default([JuryRoles.EVALUATOR])
    .min(1),
  expirationDate: Joi.date().optional(),
});

const updateJuryMemberSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  email: Joi.string().email(),
  mobile_no: Joi.string().allow("", null),
  areaOfExpertise: Joi.string().max(255).allow("", null),
  companyName: Joi.string().max(255).allow("", null),
  roles: Joi.array()
    .items(Joi.string().valid(...Object.values(JuryRoles)))
    .min(1),
  isActive: Joi.boolean(),
  expirationDate: Joi.date(),
}).min(1);

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    next();
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    next();
  };
};

// Parameter validation schemas
const programIdSchema = Joi.object({
  programId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .required(),
});

const juryIdSchema = Joi.object({
  juryId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .required(),
});

const invitationTokenSchema = Joi.object({
  token: Joi.string().min(10).required(),
});

const juryRoleSchema = Joi.object({
  role: Joi.string()
    .valid(...Object.values(JuryRoles))
    .required(),
});

/**
 * @route   POST /api/programs/:programId/jury
 * @desc    Add a jury member to a program
 * @access  Private (Institution Coordinator)
 */
router.post(
  "/programs/:programId/jury",
  validateParams(programIdSchema),
  validateRequest(addJuryMemberSchema),
  JuryController.addJuryMember
);

/**
 * @route   GET /api/programs/:programId/jury
 * @desc    Get all jury members for a program
 * @access  Private (Institution Coordinator)
 */
router.get(
  "/programs/:programId/jury",
  validateParams(programIdSchema),
  JuryController.getJuryMembersByProgram
);

/**
 * @route   GET /api/programs/:programId/jury/active
 * @desc    Get active jury members for a program
 * @access  Private (Institution Coordinator, Jury Members)
 */
router.get(
  "/programs/:programId/jury/active",
  validateParams(programIdSchema),
  JuryController.getActiveJuryMembers
);

/**
 * @route   GET /api/programs/:programId/jury/role/:role
 * @desc    Get jury members by role for a program
 * @access  Private (Institution Coordinator, Jury Members)
 */
router.get(
  "/programs/:programId/jury/role/:role",
  validateParams(programIdSchema),
  validateParams(juryRoleSchema),
  async (req, res) => {
    try {
      const { programId, role } = req.params;
      const JuryService = require("../../../services/JuryService");

      const juryMembers = await JuryService.getJuryMembersByRole(
        programId,
        role
      );

      res.status(200).json({
        success: true,
        message: `Jury members with role ${role} retrieved successfully`,
        data: juryMembers,
      });
    } catch (error) {
      console.error("Error getting jury members by role:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

/**
 * @route   GET /api/jury/assessment-criteria-options
 * @desc    Get all assessment criteria options
 * @access  Private (Jury Members)
 */
router.get(
  "/assessment-criteria-options",
  JuryController.getAssessmentCriteriaOptions
);

/**
 * @route   GET /api/jury/:juryId
 * @desc    Get a jury member by ID
 * @access  Private (Institution Coordinator, Jury Member)
 */
router.get(
  "/:juryId",
  validateParams(juryIdSchema),
  JuryController.getJuryMemberById
);

/**
 * @route   PUT /api/jury/:juryId
 * @desc    Update a jury member
 * @access  Private (Institution Coordinator)
 */
router.put(
  "/:juryId",
  validateParams(juryIdSchema),
  validateRequest(updateJuryMemberSchema),
  JuryController.updateJuryMember
);

/**
 * @route   DELETE /api/jury/:juryId
 * @desc    Remove a jury member
 * @access  Private (Institution Coordinator)
 */
router.delete(
  "/:juryId",
  validateParams(juryIdSchema),
  JuryController.removeJuryMember
);

/**
 * @route   POST /api/jury/:juryId/resend-invitation
 * @desc    Resend invitation to jury member
 * @access  Private (Institution Coordinator)
 */
router.post(
  "/:juryId/resend-invitation",
  validateParams(juryIdSchema),
  JuryController.resendInvitation
);

/**
 * @route   POST /api/programs/:programId/jury/deactivate
 * @desc    Deactivate all jury members for a program
 * @access  Private (Institution Coordinator)
 */
router.post(
  "/programs/:programId/jury/deactivate",
  validateParams(programIdSchema),
  JuryController.deactivateJuryForProgram
);

/**
 * @route   GET /api/jury/invitation/:token
 * @desc    Get jury invitation details by token
 * @access  Public
 */
router.get(
  "/invitation/:token",
  validateParams(invitationTokenSchema),
  async (req, res) => {
    try {
      const { token } = req.params;
      const JuryService = require("../../../services/JuryService");

      const invitationDetails = await JuryService.getInvitationDetails(token);

      res.status(200).json({
        success: true,
        message: "Détails de l'invitation récupérés avec succès",
        data: invitationDetails,
      });
    } catch (error) {
      console.error("Error getting invitation details:", error);
      res.status(404).json({
        success: false,
        message: "Invitation non trouvée ou expirée",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

/**
 * @route   POST /api/jury/invitation/:token/accept
 * @desc    Accept jury invitation (no password required)
 * @access  Public
 */
router.post(
  "/invitation/:token/accept",
  validateParams(invitationTokenSchema),
  JuryController.acceptInvitation
);

/**
 * @route   POST /api/jury/auto-deactivate-expired
 * @desc    Auto-deactivate jury members for expired programs
 * @access  Private (System Admin)
 */
router.post("/auto-deactivate-expired", async (req, res) => {
  try {
    const JuryService = require("../../../services/JuryService");
    const { programId } = req.body;

    const result = await JuryService.autoDeactivateExpiredJury(programId);

    res.status(200).json({
      success: true,
      message: "Auto-deactivation completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error auto-deactivating expired jury:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/**
 * @route   GET /api/programs/:programId/jury/access-validity
 * @desc    Check if jury access is still valid for a program
 * @access  Private (Institution Coordinator, Jury Members)
 */
router.get(
  "/programs/:programId/jury/access-validity",
  validateParams(programIdSchema),
  async (req, res) => {
    try {
      const { programId } = req.params;
      const JuryService = require("../../../services/JuryService");

      const isValid = await JuryService.isJuryAccessValid(programId);

      res.status(200).json({
        success: true,
        message: "Jury access validity checked successfully",
        data: {
          programId,
          accessValid: isValid,
          checkedAt: new Date(),
        },
      });
    } catch (error) {
      console.error("Error checking jury access validity:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

/**
 * @route   GET /api/programs/:programId/jury/projects-for-selection
 * @desc    Get all projects in selection step for jury evaluation
 * @access  Private (Jury Members)
 */
router.get(
  "/programs/:programId/jury/projects-for-selection",
  validateParams(programIdSchema),
  JuryController.getProjectsForSelection
);

/**
 * @route   GET /api/programs/:programId/jury/project/:projectId/detail
 * @desc    Get detailed information about a specific project for jury evaluation
 * @access  Private (Jury Members)
 */
router.get(
  "/programs/:programId/jury/project/:projectId/detail",
  validateParams(
    Joi.object({
      programId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required(),
      projectId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required(),
    })
  ),
  JuryController.getProjectDetailForSelection
);

module.exports = router;
