const express = require("express");
const router = express.Router();
const Joi = require("joi");
const standardFieldController = require("../../../controllers/standardField.controller");
// Validation schema for creating a standard field

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details.map((detail) => detail.message).join(", "),
        error: "MISSING_REQUIRED_FIELDS",
      });
    }

    next();
  };
};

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
      "URL"
    )
    .required()
    .messages({
      "string.empty": "Standard field type is required",
      "any.required": "Standard field type is required",
      "any.only":
        "Type must be one of the following: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL",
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
      "URL"
    )
    .optional()
    .messages({
      "string.empty": "Standard field type cannot be empty",
      "any.only":
        "Type must be one of the following: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL",
    }),
  options: Joi.when("type", {
    is: Joi.string().valid("SELECT", "MULTI_SELECT"),
    then: Joi.array().items(Joi.string()).min(1).optional().messages({
      "array.min":
        "At least one option is required for SELECT and MULTI_SELECT types",
    }),
    otherwise: Joi.array().items(Joi.string()).optional(),
  }),
});

// Routes
// GET /api/v1/front-office/standard-field - Get all standard fields
router.get("/", standardFieldController.getAll);

// GET /api/v1/front-office/standard-field/:id - Get a standard field by ID
router.get("/:id", standardFieldController.getById);

// POST /api/v1/front-office/standard-field - Create a new standard field
router.post(
  "/",
  validateRequest(createStandardFieldSchema),
  standardFieldController.create
);

// PUT /api/v1/front-office/standard-field/:id - Update a standard field
router.put(
  "/:id",
  validateRequest(updateStandardFieldSchema),
  standardFieldController.update
);

// DELETE /api/v1/front-office/standard-field/:id - Delete a standard field
router.delete("/:id", standardFieldController.delete);

// GET /api/v1/front-office/standard-field/validation/validate-all - Validate all existing standard fields
router.get("/validation/validate-all", standardFieldController.validateAllFields);

// GET /api/v1/front-office/standard-field/validation/available-fields - Get available field names
router.get("/validation/available-fields", standardFieldController.getAvailableFields);

module.exports = router;
