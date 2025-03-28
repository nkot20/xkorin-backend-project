const express = require("express");
const router = express.Router();
const programSetupController = require("../controllers/program-setup.controller");
const Joi = require("joi");

// Middleware de validation avec Joi
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: false,
        message: "Données invalides",
        errors: error.details.map((detail) => ({
          msg: detail.message,
          param: detail.path.join("."),
        })),
      });
    }

    next();
  };
};

// Middleware de validation avec Joi pour les paramètres
const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: false,
        message: "Paramètres invalides",
        errors: error.details.map((detail) => ({
          msg: detail.message,
          param: detail.path.join("."),
        })),
      });
    }

    next();
  };
};

// Schémas de validation pour étape 1 - Informations générales
const generalInfoSchema = Joi.object({
  name: Joi.string().required().messages({
    "string.empty": "Le nom du programme est requis",
    "any.required": "Le nom du programme est requis",
  }),
  aim: Joi.string().required().messages({
    "string.empty": "L'objectif du programme est requis",
    "any.required": "L'objectif du programme est requis",
  }),
  institutionId: Joi.string().required().messages({
    "string.empty": "L'ID de l'institution est requis",
    "any.required": "L'ID de l'institution est requis",
  }),
  generalObjectives: Joi.string().required().messages({
    "string.empty": "Les objectifs généraux sont requis",
    "any.required": "Les objectifs généraux sont requis",
  }),
  coordinatorName: Joi.string().allow("", null),
  projectManagerName: Joi.string().allow("", null),
  projectBeneficiaries: Joi.string().allow("", null),
  executionLocation: Joi.string().allow("", null),
  coordinatorSignature: Joi.string().allow("", null),
  specificObjectives: Joi.string().allow("", null),
  acronym: Joi.string().allow("", null),
  amount: Joi.number().optional().messages({
    "number.base": "Le montant doit être un nombre",
  }),
  numberOfParticipants: Joi.number().integer().optional().messages({
    "number.base": "Le nombre de participants doit être un nombre",
    "number.integer": "Le nombre de participants doit être un entier",
  }),
  startDate: Joi.date().iso().optional().messages({
    "date.format": "La date de début doit être une date valide",
  }),
  endDate: Joi.date().iso().optional().messages({
    "date.format": "La date de fin doit être une date valide",
  }),
  logoProgram: Joi.string().allow("", null),
  description: Joi.string().allow("", null),
  imprintIds: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "Les IDs d'empreinte doivent être un tableau",
  }),
  targetInstitutionId: Joi.string().allow("Nothing", null, ""),
});

// Schéma pour la validation des règles
const validationRuleSchema = Joi.object({
  type: Joi.string().required().messages({
    "string.empty": "Le type de règle de validation est requis",
    "any.required": "Le type de règle de validation est requis",
  }),
  value: Joi.any().optional(),
  values: Joi.array().optional(),
  errorMessage: Joi.string().required().messages({
    "string.empty": "Le message d'erreur est requis",
    "any.required": "Le message d'erreur est requis",
  }),
});

// Schéma de validation pour étape 2 - Critères d'éligibilité
const eligibilityCriteriaSchema = Joi.array()
  .items(
    Joi.object({
      standardFieldId: Joi.string().required().messages({
        "string.empty": "L'ID du champ standard est requis",
        "any.required": "L'ID du champ standard est requis",
      }),
      name: Joi.string().allow("", null),
      description: Joi.string().allow("", null),
      validationRules: Joi.array()
        .items(validationRuleSchema)
        .optional()
        .messages({
          "array.base": "Les règles de validation doivent être un tableau",
        }),
    })
  )
  .messages({
    "array.base": "Les critères d'éligibilité doivent être un tableau",
  });

// Schéma de validation pour étape 3 - Critères d'évaluation
const assessmentCriteriaSchema = Joi.array()
  .items(
    Joi.object({
      optionId: Joi.string().required().messages({
        "string.empty": "L'ID de l'option est requis",
        "any.required": "L'ID de l'option est requis",
      }),
      description: Joi.string().required().messages({
        "string.empty": "La description est requise",
        "any.required": "La description est requise",
      }),
    })
  )
  .messages({
    "array.base": "Les critères d'évaluation doivent être un tableau",
  });

// Schéma pour les étapes d'une phase
const stepSchema = Joi.object({
  stepId: Joi.string().required().messages({
    "string.empty": "L'ID de l'étape est requis",
    "any.required": "L'ID de l'étape est requis",
  }),
  startDate: Joi.date().iso().required().messages({
    "date.format": "La date de début de l'étape doit être une date valide",
    "any.required": "La date de début de l'étape est requise",
  }),
  endDate: Joi.date().iso().required().messages({
    "date.format": "La date de fin de l'étape doit être une date valide",
    "any.required": "La date de fin de l'étape est requise",
  }),
});

// Schéma de validation pour étape 4 - Phases
const phasesSchema = Joi.array()
  .items(
    Joi.object({
      phaseId: Joi.string().required().messages({
        "string.empty": "L'ID de la phase est requis",
        "any.required": "L'ID de la phase est requis",
      }),
      startDate: Joi.date().iso().required().messages({
        "date.format": "La date de début de la phase doit être une date valide",
        "any.required": "La date de début de la phase est requise",
      }),
      endDate: Joi.date().iso().required().messages({
        "date.format": "La date de fin de la phase doit être une date valide",
        "any.required": "La date de fin de la phase est requise",
      }),
      steps: Joi.array().items(stepSchema).optional().messages({
        "array.base": "Les étapes doivent être un tableau",
      }),
    })
  )
  .messages({
    "array.base": "Les phases doivent être un tableau",
  });

// Schéma de validation pour l'ID du programme (paramètre d'URL)
const programIdSchema = Joi.object({
  programId: Joi.string().required().messages({
    "string.empty": "L'ID du programme est requis",
    "any.required": "L'ID du programme est requis",
  }),
});

// Schéma pour la configuration complète d'un programme
const completeSetupSchema = Joi.object({
  generalInfo: generalInfoSchema.required().messages({
    "any.required": "Les informations générales sont requises",
  }),
  eligibilityCriteria: eligibilityCriteriaSchema.optional(),
  assessmentCriteria: assessmentCriteriaSchema.optional(),
  phases: phasesSchema.optional(),
});

/**
 * @route POST /api/program-setup/general
 * @desc Crée les informations générales du programme (Étape 1)
 * @access Private/Admin
 */
router.post(
  "/general",
  validateRequest(generalInfoSchema),
  programSetupController.createGeneralInformation
);

/**
 * @route POST /api/program-setup/:programId/eligibility-criteria
 * @desc Ajoute des critères d'éligibilité au programme (Étape 2)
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
 * @desc Ajoute des critères d'évaluation au programme (Étape 3)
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
 * @desc Configure les phases et étapes du programme (Étape 4)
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
 * @desc Configure un programme complet en une seule opération
 * @access Private/Admin
 */
router.post(
  "/complete",
  validateRequest(completeSetupSchema),
  programSetupController.setupCompleteProgram
);

module.exports = router;
