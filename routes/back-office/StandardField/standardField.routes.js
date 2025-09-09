const express = require("express");
const router = express.Router();
const Joi = require("joi");
const standardFieldController = require("../../../controllers/standardField.controller");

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

// Validation schema for creating a standard field
const createStandardFieldSchema = Joi.object({
  name: Joi.string().required().messages({
    "string.empty": "Standard field name is required",
    "any.required": "Standard field name is required",
  }),
  description: Joi.string()
    .required()
    .custom((value, helpers) => {
      if (!value || value.trim().length === 0) {
        return helpers.error("string.empty");
      }
      return value;
    })
    .messages({
      "string.empty":
        "Standard field description is required and cannot be empty",
      "any.required": "Standard field description is required",
    }),
  type: Joi.string()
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
      "URL",
      "AGE",
      "COUNTRY",
      "CURRENCY",
      "PERCENTAGE"
    )
    .required()
    .messages({
      "string.empty": "Standard field type is required",
      "any.required": "Standard field type is required",
      "any.only":
        "Type must be one of: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL, AGE, COUNTRY, CURRENCY, PERCENTAGE",
    }),
  options: Joi.when("type", {
    is: Joi.string().valid("SELECT", "MULTI_SELECT"),
    then: Joi.array().items(Joi.string()).min(1).required().messages({
      "array.min":
        "At least one option is required for SELECT and MULTI_SELECT types",
      "any.required": "Options are required for SELECT and MULTI_SELECT types",
    }),
    otherwise: Joi.array().items(Joi.string()).optional(),
  }),
  category: Joi.string()
    .valid("applicant", "project", "organization", "general")
    .default("general")
    .messages({
      "any.only":
        "Category must be one of: applicant, project, organization, general",
    }),
  isRequired: Joi.boolean().default(false),
  isActive: Joi.boolean().default(true),
  validationRules: Joi.object({
    min: Joi.number().optional(),
    max: Joi.number().optional(),
    minLength: Joi.number().integer().min(0).optional(),
    maxLength: Joi.number().integer().min(0).optional(),
    pattern: Joi.string().optional(),
    customMessage: Joi.string().optional(),
  }).optional(),
});

// Validation schema for updating a standard field
const updateStandardFieldSchema = Joi.object({
  name: Joi.string().optional().messages({
    "string.empty": "Standard field name cannot be empty",
  }),
  description: Joi.string().optional().messages({
    "string.empty": "Standard field description cannot be empty",
  }),
  type: Joi.string()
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
      "URL",
      "AGE",
      "COUNTRY",
      "CURRENCY",
      "PERCENTAGE"
    )
    .optional()
    .messages({
      "string.empty": "Standard field type cannot be empty",
      "any.only":
        "Type must be one of: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL, AGE, COUNTRY, CURRENCY, PERCENTAGE",
    }),
  options: Joi.when("type", {
    is: Joi.string().valid("SELECT", "MULTI_SELECT"),
    then: Joi.array().items(Joi.string()).min(1).optional().messages({
      "array.min":
        "At least one option is required for SELECT and MULTI_SELECT types",
    }),
    otherwise: Joi.array().items(Joi.string()).optional(),
  }),
  category: Joi.string()
    .valid("applicant", "project", "organization", "general")
    .optional()
    .messages({
      "any.only":
        "Category must be one of: applicant, project, organization, general",
    }),
  isRequired: Joi.boolean().optional(),
  isActive: Joi.boolean().optional(),
  validationRules: Joi.object({
    min: Joi.number().optional(),
    max: Joi.number().optional(),
    minLength: Joi.number().integer().min(0).optional(),
    maxLength: Joi.number().integer().min(0).optional(),
    pattern: Joi.string().optional(),
    customMessage: Joi.string().optional(),
  }).optional(),
});

/**
 * @route GET /api/back-office/standard-fields
 * @desc Get all standard fields
 * @access Private/Admin
 */
router.get("/", standardFieldController.getAll);

/**
 * @route GET /api/back-office/standard-fields/:id
 * @desc Get a standard field by ID
 * @access Private/Admin
 */
router.get("/:id", standardFieldController.getById);

/**
 * @route GET /api/back-office/standard-fields/category/:category
 * @desc Get standard fields by category
 * @access Private/Admin
 */
router.get("/category/:category", standardFieldController.getByCategory);

/**
 * @route POST /api/back-office/standard-fields
 * @desc Create a new standard field
 * @access Private/Admin
 */
router.post(
  "/",
  validateRequest(createStandardFieldSchema),
  standardFieldController.create
);

/**
 * @route PUT /api/back-office/standard-fields/:id
 * @desc Update a standard field
 * @access Private/Admin
 */
router.put(
  "/:id",
  validateRequest(updateStandardFieldSchema),
  standardFieldController.update
);

/**
 * @route DELETE /api/back-office/standard-fields/:id
 * @desc Delete a standard field
 * @access Private/Admin
 */
router.delete("/:id", standardFieldController.delete);

/**
 * @route GET /api/back-office/standard-fields/validation/validate-all
 * @desc Validate all existing standard fields
 * @access Private/Admin
 */
router.get(
  "/validation/validate-all",
  standardFieldController.validateAllFields
);

/**
 * @route GET /api/back-office/standard-fields/validation/available-fields
 * @desc Get available field names
 * @access Private/Admin
 */
router.get(
  "/validation/available-fields",
  standardFieldController.getAvailableFields
);

/**
 * @route POST /api/back-office/standard-fields/bulk
 * @desc Create multiple standard fields at once
 * @access Private/Admin
 */
router.post(
  "/bulk",
  validateRequest(
    Joi.object({
      fields: Joi.array().items(createStandardFieldSchema).min(1).required(),
    })
  ),
  standardFieldController.createBulk
);

module.exports = router;
