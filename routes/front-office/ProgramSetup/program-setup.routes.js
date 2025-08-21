const express = require("express");
const router = express.Router();
const programSetupController = require("../../../controllers/program-setup.controller");
const Joi = require("joi");
const { uploadProgramImages } = require("../../../middlewares/upload");

// Validation middleware with Joi
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: false,
        message: "Invalid data",
        errors: error.details.map((detail) => ({
          msg: detail.message,
          param: detail.path.join("."),
        })),
      });
    }

    next();
  };
};

// Validation middleware with Joi for parameters
const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: false,
        message: "Invalid parameters",
        errors: error.details.map((detail) => ({
          msg: detail.message,
          param: detail.path.join("."),
        })),
      });
    }

    next();
  };
};

// Validation schemas for step 1 - General information
const generalInfoSchema = Joi.object({
  name: Joi.string().required().messages({
    "string.empty": "Program name is required",
    "any.required": "Program name is required",
  }),
  aim: Joi.string().required().messages({
    "string.empty": "Program aim is required",
    "any.required": "Program aim is required",
  }),
  institutionId: Joi.string().required().messages({
    "string.empty": "Institution ID is required",
    "any.required": "Institution ID is required",
  }),
  generalObjectives: Joi.string().required().messages({
    "string.empty": "General objectives are required",
    "any.required": "General objectives are required",
  }),
  coordinatorName: Joi.string().allow("", null),
  projectManagerName: Joi.string().allow("", null),
  projectBeneficiaries: Joi.string().allow("", null),
  executionLocation: Joi.string().allow("", null),
  coordinatorSignature: Joi.string().allow("", null),
  specificObjectives: Joi.string().allow("", null),
  acronym: Joi.string().allow("", null),
  amount: Joi.number().optional().messages({
    "number.base": "Amount must be a number",
  }),
  numberOfParticipants: Joi.number().integer().optional().messages({
    "number.base": "Number of participants must be a number",
    "number.integer": "Number of participants must be an integer",
  }),
  startDate: Joi.date().iso().optional().messages({
    "date.format": "Start date must be a valid date",
  }),
  endDate: Joi.date().iso().optional().messages({
    "date.format": "End date must be a valid date",
  }),
  logoProgram: Joi.string().allow("", null),
  description: Joi.string().allow("", null),
  imprintIds: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "Imprint IDs must be an array",
  }),
  targetInstitutionId: Joi.string().allow("Nothing", null, ""),
});

// Schema for validation rules
const validationRuleSchema = Joi.object({
  type: Joi.string().required().messages({
    "string.empty": "Validation rule type is required",
    "any.required": "Validation rule type is required",
  }),
  value: Joi.any().optional(),
  values: Joi.array().optional(),
  errorMessage: Joi.optional(),
});

// Validation schema for step 2 - Eligibility criteria
const eligibilityCriteriaSchema = Joi.array()
  .items(
    Joi.object({
      standardFieldId: Joi.string().required().messages({
        "string.empty": "Standard field ID is required",
        "any.required": "Standard field ID is required",
      }),
      optionId: Joi.string().required().messages({
        "string.empty": "Option ID is required",
        "any.required": "Option ID is required",
      }),
      name: Joi.string().allow("", null),
      description: Joi.string().allow("", null),
      validationRules: Joi.array()
        .items(validationRuleSchema)
        .optional()
        .messages({
          "array.base": "Validation rules must be an array",
        }),
    })
  )
  .messages({
    "array.base": "Eligibility criteria must be an array",
  });

// Validation schema for step 3 - Assessment criteria
const assessmentCriteriaSchema = Joi.array()
  .items(
    Joi.object({
      optionId: Joi.string().required().messages({
        "string.empty": "Option ID is required",
        "any.required": "Option ID is required",
      }),
      description: Joi.string().required().messages({
        "string.empty": "Description is required",
        "any.required": "Description is required",
      }),
    })
  )
  .messages({
    "array.base": "Assessment criteria must be an array",
  });

// Schema for phase steps
const stepSchema = Joi.object({
  stepId: Joi.string().required().messages({
    "string.empty": "Step ID is required",
    "any.required": "Step ID is required",
  }),
  startDate: Joi.date().iso().required().messages({
    "date.format": "Step start date must be a valid date",
    "any.required": "Step start date is required",
  }),
  endDate: Joi.date().iso().required().messages({
    "date.format": "Step end date must be a valid date",
    "any.required": "Step end date is required",
  }),
});

// Validation schema for step 4 - Phases
const phasesSchema = Joi.array()
  .items(
    Joi.object({
      phaseId: Joi.string().required().messages({
        "string.empty": "Phase ID is required",
        "any.required": "Phase ID is required",
      }),
      startDate: Joi.date().iso().required().messages({
        "date.format": "Phase start date must be a valid date",
        "any.required": "Phase start date is required",
      }),
      endDate: Joi.date().iso().required().messages({
        "date.format": "Phase end date must be a valid date",
        "any.required": "Phase end date is required",
      }),
      steps: Joi.array().items(stepSchema).optional().messages({
        "array.base": "Steps must be an array",
      }),
    })
  )
  .messages({
    "array.base": "Phases must be an array",
  });

// Validation schema for program ID (URL parameter)
const programIdSchema = Joi.object({
  programId: Joi.string().required().messages({
    "string.empty": "Program ID is required",
    "any.required": "Program ID is required",
  }),
});

// Schema for complete program setup
const completeSetupSchema = Joi.object({
  generalInfo: generalInfoSchema.required().messages({
    "any.required": "General information is required",
  }),
  eligibilityCriteria: eligibilityCriteriaSchema.optional(),
  assessmentCriteria: assessmentCriteriaSchema.optional(),
  phases: phasesSchema.optional(),
});

/**
 * @route POST /api/program-setup/general
 * @desc Creates program general information (Step 1)
 * @access Private/Admin
 */
router.post(
  "/general",
  uploadProgramImages,
  validateRequest(generalInfoSchema),
  programSetupController.createGeneralInformation
);

/**
 * @route POST /api/program-setup/:programId/eligibility-criteria
 * @desc Adds eligibility criteria to the program (Step 2)
 * @access Private/Admin
 */
router.post(
  "/:programId/eligibility-criteria",
  validateParams(programIdSchema),
  validateRequest(eligibilityCriteriaSchema),
  programSetupController.addEligibilityCriteria
);

/**
 * @route POST /api/program-setup/:programId/assessment-criteria
 * @desc Adds assessment criteria to the program (Step 3)
 * @access Private/Admin
 */
router.post(
  "/:programId/assessment-criteria",
  validateParams(programIdSchema),
  validateRequest(assessmentCriteriaSchema),
  programSetupController.addAssessmentCriteria
);

/**
 * @route POST /api/program-setup/:programId/phases
 * @desc Sets up program phases and steps (Step 4)
 * @access Private/Admin
 */
router.post(
  "/:programId/phases",
  validateParams(programIdSchema),
  validateRequest(phasesSchema),
  programSetupController.setupProgramPhases
);

/**
 * @route POST /api/program-setup/complete
 * @desc Sets up a complete program in a single operation
 * @access Private/Admin
 */
router.post(
  "/complete",
  uploadProgramImages,
  validateRequest(completeSetupSchema),
  programSetupController.setupCompleteProgram
);

/**
 * @route PUT /api/program-setup/:programId/update
 * @desc Updates a complete program in a single operation
 * @access Private/Admin
 */
router.put(
  "/:programId/update",
  validateParams(programIdSchema),
  uploadProgramImages,
  validateRequest(completeSetupSchema),
  programSetupController.updateCompleteProgram
);

module.exports = router;
