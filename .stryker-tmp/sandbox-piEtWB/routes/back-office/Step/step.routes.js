// @ts-nocheck
const express = require("express");
const StepController = require("../../../controllers/step.controller");
const router = express.Router();
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Schema for step creation
const stepCreateSchema = Joi.object({
  name: Joi.string().required(),
  phaseId: Joi.string().required(),
});

// Schema for step update
const stepUpdateSchema = Joi.object({
  name: Joi.string(),
  phaseId: Joi.string(),
});

/**
 * @route POST /api/steps
 * @desc Create a new step
 * @access Private
 */
router.post(
  "/",
  validateSchema(stepCreateSchema),
  asyncHandler(StepController.createStep)
);

/**
 * @route GET /api/steps
 * @desc Get all steps
 * @access Private
 */
router.get("/", asyncHandler(StepController.getAllSteps));

/**
 * @route GET /api/steps/phase/:phaseId
 * @desc Get all steps for a specific phase
 * @access Private
 */
router.get("/phase/:phaseId", asyncHandler(StepController.getStepsByPhaseId));

/**
 * @route GET /api/steps/:id
 * @desc Get a step by ID
 * @access Private
 */
router.get("/:id", asyncHandler(StepController.getStepById));

/**
 * @route PUT /api/steps/:id
 * @desc Update a step
 * @access Private
 */
router.put(
  "/:id",
  validateSchema(stepUpdateSchema),
  asyncHandler(StepController.updateStep)
);

/**
 * @route DELETE /api/steps/:id
 * @desc Delete a step
 * @access Private
 */
router.delete("/:id", asyncHandler(StepController.deleteStep));

module.exports = router;
