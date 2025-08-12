const Joi = require("joi");
const express = require("express");
const router = express.Router();
const asyncHandler = require("../../../middlewares/asyncHandler");
const institutionService = require("../../../services/InstitutionService");
const logger = require("../../../logger");
const institutionController = require("../../../controllers/institution.controller");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");

router.use(authenticateKeycloak);

/**
 * @route GET /
 * @desc Get all active institutions
 * @access Public
 */
router.get("/", asyncHandler(institutionController.getAllActiveInstitutions));

/**
 * @route GET /me/:institutionId
 * @desc Get institution information with company details
 * @access Private
 */
router.get("/me/:institutionId", institutionController.getInstitutionById);

/**
 * @route   PATCH /institutions/:institutionId
 * @desc    Met à jour partiellement une institution
 *          Renvoie l’institution MAJ + manager (manager peut être null)
 * @access  Protégé (décommente si nécessaire)
 */
router.patch(
  '/update/me/:institutionId',
  // requireAuth,
  // requirePermission('institution:update'),
  institutionController.updateInstitutionById
);

/**
 * @route GET /type/:type
 * @desc Get institutions by type
 * @access Public
 */
router.get(
  "/type/:type",
  asyncHandler(institutionController.getInstitutionsByType)
);

/**
 * @route PATCH /update-first-login/:institutionId/user/:userId
 * @desc Update institution after first login
 * @access Public
 */
router.patch(
  "/update-first-login/:institutionId/user/:userId",
  asyncHandler(institutionController.updateAfterFirstLogin)
);

module.exports = router;
