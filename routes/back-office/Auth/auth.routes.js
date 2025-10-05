const express = require("express");
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const backofficeController = require("../../../controllers/backoffice.controller");

const router = express.Router();

// =====================
// Validation Schemas
// =====================

/**
 * Validation schema for admin creation
 */
const createAdminSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

/**
 * Validation schema for admin signin
 */
const signInSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

/**
 * Validation schema for institution registration
 */
const registerInstitutionSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  company: Joi.string().min(2).max(100).required(),
  agreements: Joi.boolean().required(),
  subcategory: Joi.string().optional(),
});

// =====================
// Routes
// =====================

/**
 * @route POST /api/back-office/auth/signin
 * @desc Sign in as an administrator
 * @access Public
 */
router.post(
  "/signin",
  validateSchema(signInSchema),
  asyncHandler(async (req, res) => {
    await backofficeController.signIn(req, res);
  })
);

/**
 * @route POST /api/back-office/auth/create
 * @desc Create a new administrator
 * @access Private (Admin only)
 */
router.post(
  "/create",
  validateSchema(createAdminSchema),
  asyncHandler(async (req, res) => {
    await backofficeController.createAdmin(req, res);
  })
);

/**
 * @route GET /api/back-office/auth/list
 * @desc List all administrators
 * @access Private (Admin only)
 */
router.get(
  "/list",
  asyncHandler(async (req, res) => {
    await backofficeController.listAdmins(req, res);
  })
);

/**
 * @route DELETE /api/back-office/auth/:adminId
 * @desc Delete an administrator
 * @access Private (Admin only)
 */
router.delete(
  "/:adminId",
  asyncHandler(async (req, res) => {
    await backofficeController.deleteAdmin(req, res);
  })
);

/**
 * @route POST /api/back-office/auth/register-institution
 * @desc Register a new institution
 * @access Private (Admin only)
 */
router.post(
  "/register-institution",
  validateSchema(registerInstitutionSchema),
  asyncHandler(async (req, res) => {
    await backofficeController.registerInstitution(req, res);
  })
);

module.exports = router;
