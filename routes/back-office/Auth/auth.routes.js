const express = require("express");
const Joi = require("joi");
const validateSchema = require("../../../middlewares/validationSchema");
const asyncHandler = require("../../../middlewares/asyncHandler");
const backofficeController = require("../../../controllers/backoffice.controller");

const router = express.Router();

// =====================
// Schémas de validation
// =====================

/**
 * Schéma de validation pour la création d'un admin
 */
const createAdminSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

// =====================
// Routes
// =====================

/**
 * @route POST /api/back-office/auth/create
 * @desc Créer un nouvel administrateur
 * @access Private (Admin seulement)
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
 * @desc Lister tous les administrateurs
 * @access Private (Admin seulement)
 */
router.get(
  "/list",
  asyncHandler(async (req, res) => {
    await backofficeController.listAdmins(req, res);
  })
);

module.exports = router;
