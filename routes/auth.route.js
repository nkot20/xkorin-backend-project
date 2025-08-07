const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const Joi = require("joi");
const dotenv = require("dotenv").config();
const authenticateKeycloak = require("../middlewares/keycloakAuth.middleware");
const validateSchema = require("../middlewares/validationSchema");
const asyncHandler = require("../middlewares/asyncHandler");

const User = require("../models/User");
const ROLE = require("../config/role");

const companyRepository = require("../repositories/CompanyRepository");
const personRepository = require("../repositories/PersonRepository");

const institutionService = require("../services/InstitutionService");
const authService = require("../services/AuthService");

const authController = require("../controllers/auth/auth.controller");

const logger = require("../logger");

// =====================
// Router Configuration
// =====================
const router = express.Router();
const timestamp = new Date();

// =====================
// Validation Schemas
// =====================

/**
 * Validation schema for login request
 */
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

/**
 * Validation schema for signup request
 */
const signupSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  type: Joi.string().valid("company", "institution").required(),
  company: Joi.string().optional(),
  profil: Joi.string().optional(),
});

/**
 * Validation schema for registration request (alternative route)
 */
const registerSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  company: Joi.string().required(),
  profil: Joi.string().optional(),
  type: Joi.string().required(),
});

/**
 * Validation schema for company completion request
 */
const completeCompanySchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().optional(),
  phoneNumber: Joi.string().optional(),
  address: Joi.object({
    rue: Joi.string().optional(),
    city: Joi.string().optional(),
    country: Joi.string().optional(),
  }).optional(),
  description: Joi.string().max(500).optional(),
  agreements: Joi.boolean().optional(),
  country: Joi.string().optional(),
});

/**
 * Validation schema for institution completion request
 */
const completeInstitutionSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().optional(),
  phoneNumber: Joi.string().optional(),
  address: Joi.object({
    rue: Joi.string().optional(),
    rue2: Joi.string().optional(),
    city: Joi.string().optional(),
    state: Joi.string().optional(),
    country: Joi.string().optional(),
    postcode: Joi.string().optional(),
  }).optional(),
  description: Joi.string().max(500).optional(),
  agreements: Joi.boolean().optional(),
  subcategory: Joi.string().optional(), // subcategory_id
});

/**
 * Validation schema for reset password request
 */
// const resetPasswordSchema = Joi.object({
//   email: Joi.string().email().required(),
//   newPassword: Joi.string().min(6).required(),
//   confirmNewPassword: Joi.string()
//     .valid(Joi.ref('newPassword'))
//     .required()
//     .messages({ 'any.only': 'Passwords do not match' }),
// });

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

const confirmPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});
/**
 * Validation schema for forgot password request
 */
const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    "string.email": "Email must be a valid email address.",
    "any.required": "Email is required.",
  }),
});

/**
 * Validation schema for email confirmation
 */
const validateEmailSchema = Joi.object({
  token: Joi.string().required(),
});

/**
 * Validation schema for change temporary password
 */
const changeTemporaryPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  temporaryPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

// =====================
// Helper Functions
// =====================

/**
 * Generates a JWT access token
 * @param {object} user - The user object
 * @returns {string} - JWT access token
 */
const generateAccessToken = (user) => {
  const payload = { sub: user._id };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });
};

/**
 * Generates a JWT refresh token
 * @param {object} user - The user object
 * @returns {string} - JWT refresh token
 */
const generateRefreshToken = (user) => {
  const payload = { sub: user._id };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
};

/**
 * Checks if the user has a specific role
 * @param {array} roles - Array of user roles
 * @param {string} role - Role to check
 * @returns {boolean} - True if the user has the role, false otherwise
 */
const hasRole = (roles, role) => {
  if (!Array.isArray(roles)) {
    throw new Error("First argument must be an array.");
  }
  return roles.includes(role);
};

// =====================
// Route Definitions
// =====================

/**
 * @route POST /signin
 * @desc Authenticate user and return access and refresh tokens
 * @access Public
 */
router.post(
  "/signin",
  validateSchema(loginSchema),
  asyncHandler(async (req, res) => {
    await authController.signin(req, res);
  })
);

/**
 * @route POST /signup
 * @desc Register a new user (alternative route)
 * @access Public
 */
router.post(
  "/signup",
  validateSchema(signupSchema),
  asyncHandler(async (req, res) => {
    await authController.signup(req, res);
  })
);

/**
 * @route POST /sign-up
 * @desc Register a new user with additional data
 * @access Public
 */
router.post(
  "/sign-up",
  validateSchema(registerSchema),
  asyncHandler(async (req, res) => {
    const person = await authService.register(req.body);
    logger.info(`Registration successful for user ${person.email}`, {
      user_email: person.email,
      timestamp,
    });
    res.json({ message: "Registration successful" });
  })
);

/**
 * @route GET /me
 * @desc Get authenticated user information
 * @access Private
 */
router.get(
  "/me",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    res.json(req.user);
  }
);

/**
 * @route GET /meTest
 * @desc Get authenticated user information using custom middleware
 * @access Private
 */
router.get(
  "/meTest",

  (req, res) => {
    res.json(req.user);
  }
);

/**
 * @route POST /sign-in-with-token
 * @desc Authenticate user with JWT token
 * @access Private
 */

router.post(
  "/sign-in-with-token",
  asyncHandler(authController.signInWithToken)
);

/**
 * @route POST /token/refresh
 * @desc Refresh the access token using the refresh token
 * @access Public
 */

router.post(
  "/token/refresh",
  asyncHandler(authController.refreshToken.bind(authController))
);

/**
 * @route POST /forgot-password
 * @desc Initiate forgot password process
 * @access Public
 */
// router.post(
//   '/forgot-password',
//   validateSchema(forgotPasswordSchema),
//   authController.forgotPassword
// );
router.post(
  "/forgot-password",
  validateSchema(forgotPasswordSchema),
  authController.forgotPassword
);

// Route pour confirmer la réinitialisation de mot de passe
router.post("/confirm-password-reset", authController.confirmPasswordReset);
/**
 * @route POST /forgot-password
 * @desc Initiate forgot password process
 * @access Public
 */
router.post(
  "/confirm-password-reset",
  validateSchema(confirmPasswordSchema),
  authController.confirmPasswordReset
);

/**
 * @route POST /logout
 * @desc Logout the user
 * @access Public
 */
router.post("/logout", authController.logout);

/**
 * @route POST /reset-password
 * @desc Reset password using a token
 * @access Public
 */
router.post(
  "/reset-password",
  validateSchema(resetPasswordSchema),
  authController.resetPassword
);

/**
 * @route POST /confirm-email
 * @desc Confirm email using a token
 * @access Public
 */
router.post("/confirm-email", authController.isTokenValid);

router.post("/resend-confirmation", authController.resendConfirmationEmail);

/**
 * @route POST /change-temporary-password
 * @desc Change temporary password and get valid tokens
 * @access Public
 */
router.post(
  "/change-temporary-password",
  validateSchema(changeTemporaryPasswordSchema),
  asyncHandler(async (req, res) => {
    try {
      const { email, temporaryPassword, newPassword } = req.body;

      // First, authenticate with temporary password to verify it's correct
      const tokens = await authService.authenticateUserWithKeycloak(
        email,
        temporaryPassword
      );

      if (!tokens.isTemporaryPassword) {
        return res.status(400).json({
          success: false,
          message: "This user does not have a temporary password",
        });
      }

      // Get the user from database
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Update password in Keycloak
      const KeycloakService = require("../services/keycloakService");
      const adminAccessToken = await KeycloakService.getAdminAccessToken();
      await KeycloakService.updatePassword(
        user.keycloakId,
        newPassword,
        adminAccessToken
      );

      // Now authenticate with new password to get valid tokens
      const newTokens = await authService.authenticateUserWithKeycloak(
        email,
        newPassword
      );

      // Clear validation token since password is now permanent
      await User.findByIdAndUpdate(user._id, {
        $unset: {
          validationToken: 1,
          validationExpirationToken: 1,
        },
      });

      res.status(200).json({
        success: true,
        message: "Password changed successfully",
        access_token: newTokens.access_token,
        refresh_token: newTokens.refresh_token,
        token_type: newTokens.token_type,
        expires_in: newTokens.expires_in,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      logger.error("Error changing temporary password:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  })
);

/**
 * @route POST /complete-company-info
 * @desc Complete company information for authenticated user
 * @access Private (requires authentication and COMPANY_ADMIN role)
 */
router.post(
  "/complete-company-info",
  authenticateKeycloak, // Middleware to verify JWT token
  validateSchema(completeCompanySchema),
  asyncHandler(async (req, res) => {
    await authController.completeCompanyInfo(req, res);
  })
);

/**
 * @route POST /complete-institution-info
 * @desc Complete institution information for authenticated user
 * @access Private (requires authentication and INSTITUTION_ADMIN role)
 */
router.post(
  "/complete-institution-info",
  authenticateKeycloak, // Middleware to verify JWT token
  validateSchema(completeInstitutionSchema),
  asyncHandler(async (req, res) => {
    await authController.completeInstitutionInfo(req, res);
  })
);

// =====================
// Export Router
// =====================
module.exports = router;
