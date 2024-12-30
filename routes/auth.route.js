const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const dotenv = require('dotenv').config();
const authMiddleware = require('../middlewares/authenticate.middleware');
const validateSchema = require('../middlewares/validationSchema');
const asyncHandler = require('../middlewares/asyncHandler');

const User = require('../models/User');
const ROLE = require('../config/role');

const companyRepository = require('../repositories/CompanyRepository');
const personRepository = require('../repositories/PersonRepository');

const institutionService = require('../services/InstitutionService');
const authService = require('../services/AuthService');

const authController = require('../controllers/auth/auth.controller');

const logger = require('../logger');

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
  rememberMe: Joi.boolean().optional().default(false),
});

/**
 * Validation schema for signup request
 */
const signupSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  type: Joi.string().valid('company', 'institution').required(),
  company: Joi.string().optional(),
  agreements: Joi.array().items(Joi.string()).optional(),
  profil: Joi.string().optional(),
  subcategory: Joi.string().optional(),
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
  subcategory: Joi.string().required(),
  agreements: Joi.boolean().required(),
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

/**
 * Validation schema for forgot password request
 */
const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email must be a valid email address.',
    'any.required': 'Email is required.',
  }),
});

/**
 * Validation schema for email confirmation
 */
const validateEmailSchema = Joi.object({
  token: Joi.string().required(),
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
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

/**
 * Generates a JWT refresh token
 * @param {object} user - The user object
 * @returns {string} - JWT refresh token
 */
const generateRefreshToken = (user) => {
  const payload = { sub: user._id };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Checks if the user has a specific role
 * @param {array} roles - Array of user roles
 * @param {string} role - Role to check
 * @returns {boolean} - True if the user has the role, false otherwise
 */
const hasRole = (roles, role) => {
  if (!Array.isArray(roles)) {
    throw new Error('First argument must be an array.');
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
  '/signin',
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
  '/signup',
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
  '/sign-up',
  validateSchema(registerSchema),
  asyncHandler(async (req, res) => {
    const person = await authService.register(req.body);
    logger.info(`Registration successful for user ${person.email}`, {
      user_email: person.email,
      timestamp,
    });
    res.json({ message: 'Registration successful' });
  })
);

/**
 * @route GET /me
 * @desc Get authenticated user information
 * @access Private
 */
router.get(
  '/me',
  passport.authenticate('jwt', { session: false }),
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
  '/meTest',
  authMiddleware.authenticate,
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
  '/sign-in-with-token',
  passport.authenticate('jwt', { session: false }),
  asyncHandler(async (req, res) => {
    const accessToken = generateAccessToken(req.user);
    const user = req.user;
    logger.info('Authentication with token successful', { timestamp });

    // Check user roles and enrich user data accordingly
    if (hasRole(user.role, ROLE.COMPANY_ADMIN)) {
      const person = await personRepository.findPersonByEmail(user.email);
      const company = await companyRepository.getCompany(person.company_id[0]);
      const newUser = { ...user, company, person };
      return res.json({
        message: 'Authentication successful',
        accessToken,
        user: newUser,
      });
    }

    if (
      hasRole(user.role, ROLE.INSTITUTION_ADMIN) ||
      hasRole(user.role, ROLE.INSTITUTION_EMPLOYEE)
    ) {
      const institution = await institutionService.getInstitutionByAdminId(user._id);
      const newUser = { ...user, institution };
      return res.json({
        message: 'Authentication successful',
        accessToken,
        user: newUser,
      });
    }

    // Default response for other roles
    res.json({
      message: 'Authentication successful',
      accessToken,
      user,
    });
  })
);

/**
 * @route POST /token/refresh
 * @desc Refresh the access token using the refresh token
 * @access Public
 */
router.post(
  '/token/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      logger.error('Refresh token not provided');
      return res.status(400).json({ message: 'Refresh token not provided.' });
    }

    jwt.verify(refreshToken, process.env.JWT_SECRET, async (err, payload) => {
      if (err) {
        logger.error('Invalid refresh token.');
        return res.status(401).json({ message: 'Invalid refresh token.' });
      }

      const user = await User.findById(payload.sub);
      if (!user) {
        logger.error('Authentication failed. User not found');
        return res.status(401).json({ message: 'Authentication failed. User not found.' });
      }

      const accessToken = generateAccessToken(user);
      logger.info('Access token refreshed successfully', { timestamp });
      res.json({ message: 'Access token refreshed successfully', accessToken });
    });
  })
);

/**
 * @route POST /forgot-password
 * @desc Initiate forgot password process
 * @access Public
 */
router.post(
  '/forgot-password',
  validateSchema(forgotPasswordSchema),
  authController.forgotPassword
);

/**
 * @route POST /logout
 * @desc Logout the user
 * @access Public
 */
router.post(
  '/logout',
  authController.logout
);

/**
 * @route POST /reset-password
 * @desc Reset password using a token
 * @access Public
 */
router.post(
  '/reset-password',
  validateSchema(resetPasswordSchema),
  authController.resetPassword
);

/**
 * @route POST /confirm-email
 * @desc Confirm email using a token
 * @access Public
 */
router.post(
  '/confirm-email',
  validateSchema(validateEmailSchema),
  asyncHandler(async (req, res) => {
    const { token } = req.body;

    try {
      const result = await authService.isTokenValid(token);
      logger.info('Email confirmed successfully', { timestamp });
      res.json({ message: 'Email confirmed successfully', user: result });
    } catch (err) {
      logger.error('Error confirming email', { error: err, timestamp });
      res.status(500).json({ error: 'Internal server error' });
    }
  })
);

// =====================
// Export Router
// =====================
module.exports = router;
