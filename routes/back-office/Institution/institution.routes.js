const Joi = require("joi");
const express = require("express");
const router = express.Router();
const institutionService = require("../../../services/InstitutionService");
const logger = require("../../../logger");
const asyncHandler = require("../../../middlewares/asyncHandler");
const institutionController = require("../../../controllers/institution.controller");

// Create a new institution
router.post("/create", asyncHandler(institutionController.createInstitution));

/**
 * @route GET /api/back-office/institution
 * @desc Retrieve all institutions (with optional status filter)
 * @access Private (Admin only)
 * @query {string} [status] - Filter by institution status (Active, Inactive)
 * @example GET /api/back-office/institution
 * @example GET /api/back-office/institution?status=Active
 */
router.get("/", asyncHandler(institutionController.getAllInstitutions));

// Retrieve a single institution by ID
router.get("/:id", asyncHandler(institutionController.getInstitutionById));

module.exports = router;
