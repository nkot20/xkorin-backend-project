const express = require("express");
const router = express.Router();
const CriteriaAssessmentController = require("../../../controllers/criteriaAssessment.controller");
const JuryPermissions = require("../../../middlewares/juryPermissions");
const Joi = require("joi");

// Validation schemas
const createCriteriaSchema = Joi.object({
  optionId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      "string.pattern.base": "Option ID must be a valid MongoDB ObjectId",
      "any.required": "Option ID is required",
    }),
  description: Joi.string().min(10).max(1000).required().messages({
    "string.min": "Description must be at least 10 characters long",
    "string.max": "Description cannot exceed 1000 characters",
    "any.required": "Description is required",
  }),
});

const updateCriteriaSchema = Joi.object({
  optionId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      "string.pattern.base": "Option ID must be a valid MongoDB ObjectId",
    }),
  description: Joi.string().min(10).max(1000).optional().messages({
    "string.min": "Description must be at least 10 characters long",
    "string.max": "Description cannot exceed 1000 characters",
  }),
}).min(1);

const bulkCreateCriteriaSchema = Joi.array()
  .items(createCriteriaSchema)
  .min(1)
  .max(50)
  .required()
  .messages({
    "array.min": "At least one criteria is required",
    "array.max": "Cannot create more than 50 criteria at once",
    "any.required": "Criteria array is required",
  });

// Parameter validation schemas
const programIdSchema = Joi.object({
  programId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      "string.pattern.base": "Program ID must be a valid MongoDB ObjectId",
      "any.required": "Program ID is required",
    }),
});

const criteriaIdSchema = Joi.object({
  criteriaId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      "string.pattern.base": "Criteria ID must be a valid MongoDB ObjectId",
      "any.required": "Criteria ID is required",
    }),
});

// Validation middleware
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
        details: error.details,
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
        details: error.details,
      });
    }
    next();
  };
};

/**
 * @route   GET /api/programs/:programId/criteria-assessment
 * @desc    Get all assessment criteria for a program
 * @access  Private (Jury Members)
 */
router.get(
  "/programs/:programId/criteria-assessment",
  validateParams(programIdSchema),
  JuryPermissions.requireJuryMember(),
  CriteriaAssessmentController.getCriteriaByProgram
);

/**
 * @route   GET /api/programs/:programId/criteria-assessment/stats
 * @desc    Get assessment criteria statistics for a program
 * @access  Private (Jury Members)
 */
router.get(
  "/programs/:programId/criteria-assessment/stats",
  validateParams(programIdSchema),
  JuryPermissions.requireJuryMember(),
  CriteriaAssessmentController.getCriteriaStats
);

/**
 * @route   GET /api/criteria-assessment/:criteriaId
 * @desc    Get specific assessment criteria by ID
 * @access  Private (Jury Members)
 */
router.get(
  "/criteria-assessment/:criteriaId",
  validateParams(criteriaIdSchema),
  CriteriaAssessmentController.getCriteriaById
);

/**
 * @route   POST /api/programs/:programId/criteria-assessment
 * @desc    Create a new assessment criteria (Jury President only)
 * @access  Private (Jury President)
 */
router.post(
  "/programs/:programId/criteria-assessment",
  validateParams(programIdSchema),
  validateRequest(createCriteriaSchema),
  JuryPermissions.requireJuryPresident(),
  CriteriaAssessmentController.createCriteria
);

/**
 * @route   POST /api/programs/:programId/criteria-assessment/bulk
 * @desc    Bulk create assessment criteria (Jury President only)
 * @access  Private (Jury President)
 */
router.post(
  "/programs/:programId/criteria-assessment/bulk",
  validateParams(programIdSchema),
  validateRequest(bulkCreateCriteriaSchema),
  JuryPermissions.requireJuryPresident(),
  CriteriaAssessmentController.bulkCreateCriteria
);

/**
 * @route   PUT /api/criteria-assessment/:criteriaId
 * @desc    Update an assessment criteria (Jury President only)
 * @access  Private (Jury President)
 */
router.put(
  "/criteria-assessment/:criteriaId",
  validateParams(criteriaIdSchema),
  validateRequest(updateCriteriaSchema),
  // Note: We don't use requireJuryPresident() here because the service will validate
  // based on the criteria's program ID
  CriteriaAssessmentController.updateCriteria
);

/**
 * @route   DELETE /api/criteria-assessment/:criteriaId
 * @desc    Delete an assessment criteria (Jury President only)
 * @access  Private (Jury President)
 */
router.delete(
  "/criteria-assessment/:criteriaId",
  validateParams(criteriaIdSchema),
  // Note: We don't use requireJuryPresident() here because the service will validate
  // based on the criteria's program ID
  CriteriaAssessmentController.deleteCriteria
);

module.exports = router;
