// @ts-nocheck
const express = require("express");
const PhaseController = require("../../../controllers/phase.controller");
const router = express.Router();
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Schema for phase creation
const phaseCreateSchema = Joi.object({
  name: Joi.string().required(),
});

// Schema for phase update
const phaseUpdateSchema = Joi.object({
  name: Joi.string().required(),
});

/**
 * @route POST /api/phases
 * @desc Create a new phase
 * @access Private
 */
router.post(
  "/",
  validateSchema(phaseCreateSchema),
  asyncHandler(PhaseController.createPhase)
);

/**
 * @route GET /api/phases
 * @desc Get all phases
 * @access Private
 */
router.get("/", asyncHandler(PhaseController.getAllPhases));

/**
 * @route GET /api/phases/with-steps
 * @desc Get all phases with their steps
 * @access Private
 */
router.get("/with-steps", asyncHandler(PhaseController.getPhasesWithSteps));

/**
 * @route GET /api/phases/:id
 * @desc Get a phase by ID
 * @access Private
 */
router.get("/:id", asyncHandler(PhaseController.getPhaseById));

/**
 * @route PUT /api/phases/:id
 * @desc Update a phase
 * @access Private
 */
router.put(
  "/:id",
  validateSchema(phaseUpdateSchema),
  asyncHandler(PhaseController.updatePhase)
);

/**
 * @route DELETE /api/phases/:id
 * @desc Delete a phase
 * @access Private
 */
router.delete("/:id", asyncHandler(PhaseController.deletePhase));

module.exports = router;
