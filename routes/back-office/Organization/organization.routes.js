const express = require("express");
const router = express.Router();
const Joi = require("joi");
const organizationController = require("../../../controllers/organization.controller");

/**
 * @route GET /api/back-office/organizations
 * @desc Get all organizations
 * @access Private/Admin
 */
router.get("/", organizationController.getAllOrganizations);

/**
 * @route GET /api/back-office/organizations/:id
 * @desc Get organization by ID
 * @access Private/Admin
 */
router.get("/:id", organizationController.getOrganizationById);

/**
 * @route POST /api/back-office/organizations
 * @desc Create a new organization
 * @access Private/Admin
 */
router.post("/", organizationController.createOrganization);

/**
 * @route PUT /api/back-office/organizations/:id
 * @desc Update an organization
 * @access Private/Admin
 */
router.put("/:id", organizationController.updateOrganization);

/**
 * @route DELETE /api/back-office/organizations/:id
 * @desc Delete an organization
 * @access Private/Admin
 */
router.delete("/:id", organizationController.deleteOrganization);

/**
 * @route GET /api/back-office/organizations/:id/programs
 * @desc Get all programs for an organization
 * @access Private/Admin
 */
router.get("/:id/programs", organizationController.getOrganizationPrograms);

module.exports = router;
