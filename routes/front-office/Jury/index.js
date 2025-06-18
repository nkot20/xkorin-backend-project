const express = require("express");
const router = express.Router();
const juryRoutes = require("./jury.routes");
const criteriaAssessmentRoutes = require("./criteriaAssessment.routes");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");
const JuryController = require("../../../controllers/jury.controller");
const Joi = require("joi");

// Validation schema for invitation token
const invitationTokenSchema = Joi.object({
  token: Joi.string().min(10).required(),
});

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    next();
  };
};

// PUBLIC ROUTES (no authentication required)
/**
 * @route   GET /api/jury/invitation/:token
 * @desc    Get jury invitation details by token
 * @access  Public
 */
router.get(
  "/invitation/:token",
  validateParams(invitationTokenSchema),
  async (req, res) => {
    try {
      const { token } = req.params;
      const JuryService = require("../../../services/JuryService");

      const invitationDetails = await JuryService.getInvitationDetails(token);

      res.status(200).json({
        success: true,
        message: "Détails de l'invitation récupérés avec succès",
        data: invitationDetails,
      });
    } catch (error) {
      console.error("Error getting invitation details:", error);
      res.status(404).json({
        success: false,
        message: "Invitation non trouvée ou expirée",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

/**
 * @route   POST /api/jury/invitation/:token/accept
 * @desc    Accept jury invitation (no password required)
 * @access  Public
 */
router.post(
  "/invitation/:token/accept",
  validateParams(invitationTokenSchema),
  JuryController.acceptInvitation
);

// Apply authentication middleware to protected routes
router.use(authenticateKeycloak);

// Mount jury routes (protected)
router.use("/", juryRoutes);

// Mount criteria assessment routes (for jury president) (protected)
router.use("/", criteriaAssessmentRoutes);

module.exports = router;
