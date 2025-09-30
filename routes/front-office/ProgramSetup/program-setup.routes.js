const express = require("express");
const router = express.Router();
const programSetupController = require("../../../controllers/program-setup.controller");
const Joi = require("joi");
const { uploadProgramImages } = require("../../../middlewares/upload");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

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

// Validation schema for field type (URL parameter)
const fieldTypeSchema = Joi.object({
  fieldType: Joi.string()
    .valid(
      "TEXT",
      "NUMBER",
      "DATE",
      "BOOLEAN",
      "SELECT",
      "MULTI_SELECT",
      "RANGE",
      "EMAIL",
      "PHONE",
      "URL"
    )
    .required()
    .messages({
      "string.empty": "Field type is required",
      "any.required": "Field type is required",
      "any.only":
        "Field type must be one of: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL",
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

// Schema for new program creation with simplified structure
const newProgramSchema = Joi.object({
  generalInformation: Joi.object({
    name: Joi.string().required().messages({
      "string.empty": "Program name is required",
      "any.required": "Program name is required",
    }),
    acronym: Joi.string().optional().allow(""),
    category: Joi.string()
      .valid("Financing", "Training", "Support")
      .required()
      .messages({
        "any.only": "Category must be one of: Financing, Training, Support",
        "any.required": "Category is required",
      }),
    description: Joi.string().required().messages({
      "string.empty": "Description is required",
      "any.required": "Description is required",
    }),
    generalObjective: Joi.string().optional().allow(""),
    specificObjectives: Joi.array().items(Joi.string()).optional(),
    totalAmountAllocated: Joi.number().optional(),
    currency: Joi.string().when("totalAmountAllocated", {
      is: Joi.exist(),
      then: Joi.required().messages({
        "any.required": "Currency ID is required when amount is specified",
      }),
      otherwise: Joi.optional(),
    }),
    participantCount: Joi.number().integer().optional(),
    location: Joi.string().optional().allow(""),
    logoUrl: Joi.string().optional().allow(""),
  }).required(),

  program_In_Actors: Joi.array()
    .items(
      Joi.object({
        role: Joi.string().required().messages({
          "any.required": "Role is required for each actor",
        }),
        name: Joi.string().required().messages({
          "any.required": "Name is required for each actor",
        }),
        email: Joi.string().email().required().messages({
          "string.email": "Valid email is required",
          "any.required": "Email is required for each actor",
        }),
        phone: Joi.string().optional().allow(""),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one program actor is required",
      "any.required": "Program actors are required",
    }),

  eligibility: Joi.object({
    applicantType: Joi.string()
      .valid("naturalPerson", "legalEntity")
      .required()
      .messages({
        "any.only": "Applicant type must be naturalPerson or legalEntity",
        "any.required": "Applicant type is required",
      }),
    criteria: Joi.array()
      .items(
        Joi.object({
          entity: Joi.string().valid("applicant", "project").required(),
          standardFieldId: Joi.string().required(),
          condition: Joi.string().required(),
          value: Joi.any().optional(),
        })
      )
      .optional(),
  }).optional(),

  evaluation: Joi.object({
    criteria: Joi.array()
      .items(
        Joi.object({
          optionId: Joi.string().required().messages({
            "string.empty": "Option ID is required",
            "any.required": "Option ID is required",
          }),
          description: Joi.string().required().messages({
            "any.required": "Description is required for evaluation criteria",
          }),
        })
      )
      .min(1)
      .required()
      .messages({
        "array.min": "At least one evaluation criterion is required",
        "any.required": "Evaluation criteria are required",
      }),
  }).required(),

  imprints: Joi.array().items(Joi.string()).optional(),

  planning: Joi.object({
    startDate: Joi.date().iso().required().messages({
      "date.format": "Start date must be a valid ISO date",
      "any.required": "Start date is required",
    }),
    durationInDays: Joi.number().integer().min(1).required().messages({
      "number.min": "Duration must be at least 1 day",
      "any.required": "Duration in days is required",
    }),
  }).required(),

  organizationId: Joi.string().optional().messages({
    "string.empty": "Organization ID must be a valid string",
  }),

  // Program Steps configuration
  programSteps: Joi.array()
    .items(
      Joi.object({
        stepId: Joi.string().required().messages({
          "any.required": "Step ID is required",
        }),
        startDate: Joi.date().iso().required().messages({
          "date.format": "Start date must be a valid ISO date",
          "any.required": "Start date is required for program step",
        }),
        endDate: Joi.date().iso().required().messages({
          "date.format": "End date must be a valid ISO date",
          "any.required": "End date is required for program step",
        }),
        status: Joi.string()
          .valid("pending", "active", "completed", "cancelled")
          .default("pending")
          .messages({
            "any.only":
              "Status must be one of: pending, active, completed, cancelled",
          }),
      })
    )
    .optional()
    .messages({
      "array.base": "Program steps must be an array",
    }),
});

// Schema for Stakeholder step (Step 2)
const stakeholderSchema = Joi.object({
  program_In_Actors: Joi.array()
    .items(
      Joi.object({
        role: Joi.string()
          .valid("coordinator", "participant", "evaluator", "admin")
          .required()
          .messages({
            "any.only":
              "Role must be one of: coordinator, participant, evaluator, admin",
            "any.required": "Role is required",
          }),
        name: Joi.string().required().messages({
          "any.required": "Name is required",
        }),
        email: Joi.string().email().required().messages({
          "string.email": "Email must be a valid email address",
          "any.required": "Email is required",
        }),
        phone: Joi.string().optional(),
        company: Joi.string().optional(),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one stakeholder is required",
      "any.required": "Program stakeholders are required",
    }),
});

// Schema for Planning step (Step 5)
const planningSchema = Joi.object({
  planning: Joi.object({
    startDate: Joi.date().iso().required().messages({
      "date.format": "Start date must be a valid ISO date",
      "any.required": "Start date is required",
    }),
  }).required(),

  programSteps: Joi.array()
    .items(
      Joi.object({
        stepId: Joi.string().required().messages({
          "any.required": "Step ID is required",
        }),
        startDate: Joi.date().iso().required().messages({
          "date.format": "Start date must be a valid ISO date",
          "any.required": "Start date is required for program step",
        }),
        endDate: Joi.date().iso().required().messages({
          "date.format": "End date must be a valid ISO date",
          "any.required": "End date is required for program step",
        }),
        status: Joi.string()
          .valid("pending", "active", "completed", "cancelled")
          .default("pending")
          .messages({
            "any.only":
              "Status must be one of: pending, active, completed, cancelled",
          }),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one program step is required",
      "any.required": "Program steps are required",
    }),
});

// Schema for Step 1: General Information
const step1GeneralInfoSchema = Joi.object({
  name: Joi.string().required().messages({
    "any.required": "Program name is required",
    "string.empty": "Program name cannot be empty",
  }),
  acronym: Joi.string().optional().allow(""),
  category: Joi.string()
    .valid("Financing", "Training", "Support")
    .required()
    .messages({
      "any.only": "Category must be one of: Financing, Training, Support",
      "any.required": "Category is required",
    }),
  aim: Joi.string()
    .valid("Financing", "Technical Assistance", "Capacity Building")
    .required()
    .messages({
      "any.only":
        "Aim must be one of: Financing, Technical Assistance, Capacity Building",
      "any.required": "Program aim is required",
    }),
  description: Joi.string().required().messages({
    "any.required": "Program description is required",
    "string.empty": "Description cannot be empty",
  }),
  generalObjective: Joi.string().optional().allow(""),
  specificObjectives: Joi.array().items(Joi.string()).optional(),
  totalAmountAllocated: Joi.number().positive().optional().messages({
    "number.positive": "Amount must be a positive number",
  }),
  currency: Joi.string()
    .when("totalAmountAllocated", {
      is: Joi.exist(),
      then: Joi.required().messages({
        "any.required": "Currency ID is required when amount is specified",
        "string.empty": "Currency ID cannot be empty",
      }),
      otherwise: Joi.optional(),
    })
    .messages({
      "string.base": "Currency must be a valid currency ID (ObjectId)",
    }),
  participantCount: Joi.number().integer().positive().optional().messages({
    "number.positive": "Participant count must be a positive number",
    "number.integer": "Participant count must be an integer",
  }),
  executionLocation: Joi.string().optional().allow(""),
  // Updated to use locations array for ProgramLocation model
  locations: Joi.array()
    .items(
      Joi.string().messages({
        "string.empty": "Location cannot be empty",
      })
    )
    .optional()
    .messages({
      "array.base": "Locations must be an array of location strings",
    }),
  organizationId: Joi.string().required().messages({
    "any.required": "Organization ID is required",
  }),
  imprints: Joi.array().items(Joi.string()).optional(),
});

// Schema for Step 2: Stakeholders (using Prog_Int_Actors)
const step2StakeholdersSchema = Joi.object({
  stakeholders: Joi.array()
    .items(
      Joi.object({
        role: Joi.string()
          .valid("coordinator", "participant", "evaluator", "admin")
          .required()
          .messages({
            "any.only":
              "Role must be one of: coordinator, participant, evaluator, admin",
            "any.required": "Role is required",
          }),
        name: Joi.string().required().messages({
          "any.required": "Name is required",
        }),
        email: Joi.string().email().required().messages({
          "string.email": "Email must be a valid email address",
          "any.required": "Email is required",
        }),
        phone: Joi.string().optional().allow(""),
        company: Joi.string().optional().allow(""),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one stakeholder is required",
      "any.required": "Stakeholders are required",
    }),
});

// Schema for Natural Person eligibility criteria
const naturalPersonCriteriaSchema = Joi.object({
  entity: Joi.string().valid("applicant").default("applicant"),
  standardFieldId: Joi.string().required().messages({
    "any.required": "Standard field ID is required",
  }),
  condition: Joi.string()
    .valid(
      "equals",
      "less_than",
      "greater_than",
      "between",
      "less_than_or_equal_to",
      "greater_than_or_equal_to",
      "not_equals"
    )
    .required()
    .messages({
      "any.only": "Condition must be one of the valid comparison operators",
      "any.required": "Condition is required for eligibility criteria",
    }),
  value: Joi.alternatives()
    .try(Joi.string(), Joi.number(), Joi.date())
    .required()
    .messages({
      "any.required": "Value is required for eligibility criteria",
    }),
  name: Joi.string().optional(),
  description: Joi.string().optional(),
});

// Schema for Legal Entity eligibility criteria
const legalEntityCriteriaSchema = Joi.object({
  // Legal name criteria
  legalName: Joi.object({
    enabled: Joi.boolean().default(false),
    required: Joi.boolean().default(false),
  }).optional(),

  // Creation date criteria
  creationDate: Joi.object({
    enabled: Joi.boolean().default(false),
    condition: Joi.string()
      .valid("before", "after", "between")
      .when("enabled", {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
    value: Joi.alternatives()
      .try(
        Joi.date(),
        Joi.object({
          from: Joi.date(),
          to: Joi.date(),
        })
      )
      .when("enabled", {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
  }).optional(),

  // Number of employees criteria
  numberOfEmployees: Joi.object({
    enabled: Joi.boolean().default(false),
    condition: Joi.string()
      .valid("greater_than", "less_than", "between", "equals")
      .when("enabled", {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
    value: Joi.alternatives()
      .try(
        Joi.number().integer().positive(),
        Joi.object({
          min: Joi.number().integer().positive(),
          max: Joi.number().integer().positive(),
        })
      )
      .when("enabled", {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
  }).optional(),

  // Country criteria
  country: Joi.object({
    enabled: Joi.boolean().default(false),
    criteria: Joi.array()
      .items(Joi.string())
      .when("enabled", {
        is: true,
        then: Joi.array().min(1).required(),
        otherwise: Joi.optional(),
      })
      .messages({
        "array.min": "At least one country must be selected",
      }),
  }).optional(),

  // Project information criteria (expandable section)
  projectInformation: Joi.object({
    enabled: Joi.boolean().default(false),
    criteria: Joi.array()
      .items(
        Joi.object({
          fieldName: Joi.string().required(),
          condition: Joi.string().required(),
          value: Joi.alternatives().try(
            Joi.string(),
            Joi.number(),
            Joi.array()
          ),
        })
      )
      .when("enabled", {
        is: true,
        then: Joi.optional(),
        otherwise: Joi.optional(),
      }),
  }).optional(),
});

// Schema for Step 3: Eligibility Criteria (Dynamic based on applicant type)
const step3EligibilitySchema = Joi.object({
  applicantType: Joi.string()
    .valid("naturalPerson", "legalEntity")
    .required()
    .messages({
      "any.only": "Applicant type must be either naturalPerson or legalEntity",
      "any.required": "Applicant type is required",
    }),
}).when(Joi.object({ applicantType: "naturalPerson" }).unknown(), {
  then: Joi.object({
    criteria: Joi.array()
      .items(naturalPersonCriteriaSchema)
      .optional()
      .messages({
        "array.base": "Criteria must be an array for natural persons",
      }),
  }),
  otherwise: Joi.object({
    legalEntityCriteria: legalEntityCriteriaSchema.required().messages({
      "any.required": "Legal entity criteria configuration is required",
    }),
  }),
});

// Schema for Step 4: Evaluation Criteria
const step4EvaluationSchema = Joi.object({
  criteria: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().required().messages({
          "any.required": "Criterion title is required",
          "string.empty": "Criterion title cannot be empty",
        }),
        optionId: Joi.string().required().messages({
          "any.required": "Option ID is required (contains importance level)",
          "string.empty": "Option ID cannot be empty",
        }),
        description: Joi.string().required().messages({
          "any.required": "Description is required for evaluation criteria",
          "string.empty": "Description cannot be empty",
        }),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one evaluation criterion is required",
      "any.required": "Evaluation criteria are required",
    }),
});

// Schema for Step 5: Planning and Program Steps
const step5PlanningSchema = Joi.object({
  startDate: Joi.date().iso().required().messages({
    "date.format": "Start date must be a valid ISO date",
    "any.required": "Start date is required",
  }),
  programSteps: Joi.array()
    .items(
      Joi.object({
        stepId: Joi.string().required().messages({
          "any.required": "Step ID is required",
        }),
        startDate: Joi.date().iso().required().messages({
          "date.format": "Start date must be a valid ISO date",
          "any.required": "Start date is required for program step",
        }),
        endDate: Joi.date().iso().required().messages({
          "date.format": "End date must be a valid ISO date",
          "any.required": "End date is required for program step",
        }),
        status: Joi.string()
          .valid("pending", "active", "completed", "cancelled")
          .default("pending")
          .messages({
            "any.only":
              "Status must be one of: pending, active, completed, cancelled",
          }),
      })
    )
    .min(1)
    .required()
    .messages({
      "array.min": "At least one program step is required",
      "any.required": "Program steps are required",
    }),
});

// Schema for Complete Program Creation (All steps in one)
const completeNewProgramSchema = Joi.object({
  // Step 1: General Information
  generalInformation: step1GeneralInfoSchema.required(),

  // Step 2: Stakeholders
  stakeholders: step2StakeholdersSchema.extract("stakeholders").required(),

  // Step 3: Eligibility Criteria
  eligibility: step3EligibilitySchema.required(),

  // Step 4: Evaluation Criteria
  evaluation: step4EvaluationSchema.required(),

  // Step 5: Planning
  planning: step5PlanningSchema.required(),
});

// ===== NEW STEP-BY-STEP PROGRAM CREATION ROUTES =====

/**
 * @route POST /api/program-setup/step1/general-information
 * @desc Step 1: Creates program general information
 * @access Private/Admin
 */
router.post(
  "/step1/general-information",
  uploadProgramImages,
  validateRequest(step1GeneralInfoSchema),
  programSetupController.createProgramStep1
);

/**
 * @route POST /api/program-setup/:programId/step2/stakeholders
 * @desc Step 2: Adds stakeholders to the program using Prog_Int_Actors
 * @access Private/Admin
 */
router.post(
  "/:programId/step2/stakeholders",
  validateParams(programIdSchema),
  validateRequest(step2StakeholdersSchema),
  programSetupController.addProgramStep2Stakeholders
);

/**
 * @route POST /api/program-setup/:programId/step3/eligibility
 * @desc Step 3: Sets eligibility criteria for the program
 * @access Private/Admin
 */
router.post(
  "/:programId/step3/eligibility",
  validateParams(programIdSchema),
  validateRequest(step3EligibilitySchema),
  programSetupController.setProgramStep3Eligibility
);

/**
 * @route POST /api/program-setup/:programId/step4/evaluation
 * @desc Step 4: Sets evaluation criteria for the program
 * @access Private/Admin
 */
router.post(
  "/:programId/step4/evaluation",
  validateParams(programIdSchema),
  validateRequest(step4EvaluationSchema),
  programSetupController.setProgramStep4Evaluation
);

/**
 * @route POST /api/program-setup/:programId/step5/planning
 * @desc Step 5: Sets program planning and program steps
 * @access Private/Admin
 */
router.post(
  "/:programId/step5/planning",
  validateParams(programIdSchema),
  validateRequest(step5PlanningSchema),
  programSetupController.setProgramStep5Planning
);

/**
 * @route GET /api/program-setup/:programId/status
 * @desc Get the current status/progress of program creation
 * @access Private/Admin
 */
router.get(
  "/:programId/status",
  validateParams(programIdSchema),
  programSetupController.getProgramCreationStatus
);

// GET - Program current status (phase and step information)
router.get(
  "/:programId/current-status",
  validateParams(programIdSchema),
  programSetupController.getProgramCurrentStatus
);


/**
 * @route GET /api/program-setup/standard-fields
 * @desc Get standard fields with optional filtering by applicant type and entity
 * @query applicantType - Optional filter: "naturalPerson" or "legalEntity"
 * @query entity - Optional filter: "applicant" or "project"
 * @access Private/Admin
 */
router.get(
  "/standard-fields",
  authenticateKeycloak,
  programSetupController.getStandardFields
);

/**
 * @route POST /api/program-setup/create-complete-program-test
 * @desc Create a complete program in one request (all 5 steps) - TEST VERSION
 * @access Public (for testing)
 */
router.post(
  "/create-complete-program-test",
  uploadProgramImages,
  programSetupController.createCompleteProgram
);

/**
 * @route PUT /api/program-setup/:programId/step1/general-information
 * @desc Update Step 1: General information
 * @access Private/Admin
 */
router.put(
  "/:programId/step1/general-information",
  validateParams(programIdSchema),
  uploadProgramImages,
  validateRequest(step1GeneralInfoSchema),
  programSetupController.updateProgramStep1
);

/**
 * @route PUT /api/program-setup/:programId/step2/stakeholders
 * @desc Update Step 2: Stakeholders
 * @access Private/Admin
 */
router.put(
  "/:programId/step2/stakeholders",
  validateParams(programIdSchema),
  validateRequest(step2StakeholdersSchema),
  programSetupController.updateProgramStep2Stakeholders
);

/**
 * @route PUT /api/program-setup/:programId/step3/eligibility
 * @desc Update Step 3: Eligibility criteria
 * @access Private/Admin
 */
router.put(
  "/:programId/step3/eligibility",
  validateParams(programIdSchema),
  validateRequest(step3EligibilitySchema),
  programSetupController.updateProgramStep3Eligibility
);

/**
 * @route PUT /api/program-setup/:programId/step4/evaluation
 * @desc Update Step 4: Evaluation criteria
 * @access Private/Admin
 */
router.put(
  "/:programId/step4/evaluation",
  validateParams(programIdSchema),
  validateRequest(step4EvaluationSchema),
  programSetupController.updateProgramStep4Evaluation
);

/**
 * @route PUT /api/program-setup/:programId/step5/planning
 * @desc Update Step 5: Planning and program steps
 * @access Private/Admin
 */
router.put(
  "/:programId/step5/planning",
  validateParams(programIdSchema),
  validateRequest(step5PlanningSchema),
  programSetupController.updateProgramStep5Planning
);

// ===== END NEW STEP-BY-STEP ROUTES =====


/**
 * @route POST /api/program-setup/:programId/stakeholders
 * @desc Adds stakeholders to the program (Step 2)
 * @access Private/Admin
 */
router.post(
  "/:programId/stakeholders",
  validateParams(programIdSchema),
  validateRequest(stakeholderSchema),
  programSetupController.addProgramStakeholders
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
 * @route POST /api/program-setup/:programId/planning
 * @desc Sets up program planning with steps (Step 5)
 * @access Private/Admin
 */
router.post(
  "/:programId/planning",
  validateParams(programIdSchema),
  validateRequest(planningSchema),
  programSetupController.setupProgramPlanning
);

/**
 * @route GET /api/program-setup/standard-fields
 * @desc Get available standard fields for eligibility criteria
 * @access Private/Admin
 */
router.get("/standard-fields", programSetupController.getStandardFields);

/**
 * @route GET /api/program-setup/conditions/:fieldType
 * @desc Get validation conditions for a specific field type
 * @access Private/Admin
 */
router.get(
  "/conditions/:fieldType",
  validateParams(fieldTypeSchema),
  programSetupController.getConditionsByFieldType
);

/**
 * @route GET /api/program-setup/conditions
 * @desc Get all field types and their validation conditions
 * @access Private/Admin
 */
router.get("/conditions", programSetupController.getAllFieldTypesAndConditions);

/**
 * @route GET /api/program-setup/currencies
 * @desc Get available currencies for program creation
 * @access Private/Admin
 */
router.get("/currencies", programSetupController.getCurrencies);

/**
 * @route GET /api/program-setup/currencies/:currencyCode
 * @desc Get specific currency details by ISO code
 * @access Private/Admin
 */
router.get(
  "/currencies/:currencyCode",
  programSetupController.getCurrencyByCode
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

/**
 * @swagger
 * /program-setup/create-complete-program:
 *   post:
 *     summary: Create a complete program in a single request
 *     description: |
 *       Unified route to create a complete program with all its steps in one operation.
 *
 *       **Included Steps:**
 *       - **Step 1** (mandatory): General program information
 *       - **Step 2** (mandatory): Stakeholders
 *       - **Step 3** (mandatory): Eligibility criteria
 *       - **Step 4** (optional): Evaluation criteria
 *       - **Step 5** (mandatory): Planning and program steps
 *
 *       **Important note on eligibility criteria (Step 3):**
 *       - The `standardFieldId` must exist in the `StandardField` collection
 *       - The `optionId` must exist in the `Option` collection
 *       - If a field does not exist, the criterion will be skipped with a warning in the logs
 *     tags: [Program Setup]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - programData
 *             properties:
 *               programData:
 *                 type: string
 *                 description: Stringified JSON containing all program data
 *                 example: |
 *                   {
 *                     "step1": {
 *                       "name": "Programme Test 2025",
 *                       "description": "Description du programme",
 *                       "category": "Training",
 *                       "aim": "Financing",
 *                       "organizationId": "68d6dafeb92e83f77a891e48",
 *                       "currency": "68beb7fe3f1813aee694c104",
 *                       "totalAmountAllocated": 50000,
 *                       "participantCount": 100,
 *                       "executionLocation": "Yaoundé, Cameroun"
 *                     },
 *                     "step2": {
 *                       "stakeholders": [
 *                         {
 *                           "role": "coordinator",
 *                           "name": "Dr. Coordinator",
 *                           "email": "coordinator@example.com",
 *                           "phone": "+237123456789"
 *                         }
 *                       ]
 *                     },
 *                     "step3": {
 *                       "applicantType": "naturalPerson",
 *                       "criteria": [
 *                         {
 *                           "entity": "applicant",
 *                           "standardFieldId": "68c8ae7eda202710e1d32f58",
 *                           "condition": "EQUALS",
 *                           "optionId": "677813eb4333d59588d42d03",
 *                           "value": "Male",
 *                           "description": "Genre"
 *                         }
 *                       ]
 *                     },
 *                     "step4": {
 *                       "criteria": [
 *                         {
 *                           "title": "Academic Performance",
 *                           "description": "Evaluate academic achievements",
 *                           "optionId": "667813eb4333d59588d42d08"
 *                         }
 *                       ]
 *                     },
 *                     "step5": {
 *                       "startDate": "2025-01-15T00:00:00.000Z",
 *                       "programSteps": [
 *                         {
 *                           "stepId": "67ee5e43c7ae04ebe100a02d",
 *                           "startDate": "2025-01-15T00:00:00.000Z",
 *                           "endDate": "2025-01-30T00:00:00.000Z"
 *                         }
 *                       ]
 *                     }
 *                   }
 *               logoProgram:
 *                 type: string
 *                 format: binary
 *                 description: Program logo (optional)
 *               coordinatorSignature:
 *                 type: string
 *                 format: binary
 *                 description: Coordinator signature (optional)
 *     responses:
 *       201:
 *         description: Program created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Complete program created successfully! All 5 steps completed."
 *                 data:
 *                   type: object
 *                   properties:
 *                     programId:
 *                       type: string
 *                       example: "68dbb1a5eac5c63d5953c326"
 *                     program:
 *                       type: object
 *                       description: Complete program details
 *                     step1:
 *                       type: object
 *                       properties:
 *                         locations:
 *                           type: array
 *                           items:
 *                             type: string
 *                         currency:
 *                           type: string
 *                     step2:
 *                       type: object
 *                       properties:
 *                         stakeholders:
 *                           type: array
 *                           description: List of created stakeholders
 *                         totalStakeholders:
 *                           type: number
 *                     step3:
 *                       type: object
 *                       properties:
 *                         applicantType:
 *                           type: string
 *                           enum: [naturalPerson, legalEntity]
 *                         totalCriteria:
 *                           type: number
 *                           description: Number of eligibility criteria created
 *                         eligibility:
 *                           type: object
 *                           properties:
 *                             applicantType:
 *                               type: string
 *                             criteria:
 *                               type: array
 *                               items:
 *                                 type: string
 *                               description: IDs of eligibility criteria
 *                     step4:
 *                       type: object
 *                       properties:
 *                         evaluationCriteria:
 *                           type: array
 *                           description: List of created evaluation criteria
 *                         totalCriteria:
 *                           type: number
 *                     step5:
 *                       type: object
 *                       properties:
 *                         programStartDate:
 *                           type: string
 *                           format: date-time
 *                         programEndDate:
 *                           type: string
 *                           format: date-time
 *                         totalProgramDuration:
 *                           type: number
 *                           description: Total duration in days
 *                         phases:
 *                           type: array
 *                           description: Program phases with their steps
 *                         totalPhases:
 *                           type: number
 *                         programSteps:
 *                           type: array
 *                           description: Created program steps
 *                         totalSteps:
 *                           type: number
 *                     completedAt:
 *                       type: string
 *                       format: date-time
 *                     completedSteps:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["step1", "step2", "step3", "step4", "step5"]
 *                     allStepsCompleted:
 *                       type: boolean
 *       400:
 *         description: Data validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *                 error:
 *                   type: string
 *             examples:
 *               missing_standardField:
 *                 summary: StandardField does not exist
 *                 value:
 *                   status: false
 *                   message: "Standard field not found"
 *                   error: "The specified standardFieldId does not exist in the database"
 *               missing_organization:
 *                 summary: Organization does not exist
 *                 value:
 *                   status: false
 *                   message: "organizationId is required"
 *                   error: "VALIDATION_ERROR"
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "User not authenticated"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Error creating complete program"
 *
 * @route POST /api/program-setup/create-complete-program
 * @desc Create a program with flexible steps (steps 1, 2, 3, 5 mandatory, step 4 optional)
 * @access Private/Admin
 */
router.post(
  "/create-complete-program",
  authenticateKeycloak,
  uploadProgramImages,
  programSetupController.createCompleteProgram
);


module.exports = router;
