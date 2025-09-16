const Joi = require("joi");
const express = require("express");
const multer = require("multer");
const path = require("path");
const personRepository = require("../../../repositories/PersonRepository");
const companyRepository = require("../../../repositories/CompanyRepository");
const router = express.Router();
const logger = require("../../../logger");
const authMiddleware = require("../../../middlewares/authenticate.middleware");
const validateSchema = require("../../../middlewares/validationSchema");
const userController = require("../../../controllers/user.controller");
const asyncHandler = require("../../../middlewares/asyncHandler");

// Configuration Multer for institution logo and signature uploads
const institutionStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Destination according to file type
    if (file.fieldname === "logo") {
      cb(null, "public/logos/");
    } else if (file.fieldname === "signature") {
      cb(null, "public/signatures/");
    } else {
      cb(new Error("Unauthorized file field!"), false);
    }
  },
  filename: function (req, file, cb) {
    // Generate unique filename for file
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const prefix =
      file.fieldname === "logo"
        ? "institution-logo-"
        : "institution-signature-";
    cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
  },
});

const institutionFileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const institutionUpload = multer({
  storage: institutionStorage,
  fileFilter: institutionFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for institution logo and signature
  },
});

// Multer configuration for user avatar uploads
const avatarStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/"); // Avatar destination folder
  },
  filename: function (req, file, cb) {
    // Generate unique filename for avatar
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "avatar-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const avatarFileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed for avatars!"), false);
  }
};

const avatarUpload = multer({
  storage: avatarStorage,
  fileFilter: avatarFileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit for avatars
  },
});

// get by isoCode language
// router.patch('/update/:userId', async (req, res) => {
//     try {
//         const user = req.body.user;
//         const person = req.body.person;
//         const company = req.body.company;
//         const userResponse = await userRepository.updateUser(req.params.userId, user);
//         const personResponse = await personRepository.updatePerson(person._id, person);
//         const companyResponse = await companyRepository.updateCompany(company._id, company);
//         return res.status(200).send(userResponse);
//     } catch (error) {
//         logger.error('Error when setting infos', { error: error });
//         return res.status(400).json({
//             error: error.message,
//         });
//     }
// });
const updateUserSchema = Joi.object({
  email: Joi.string().email().trim().optional().messages({
    "string.empty": "Email cannot be empty.",
    "string.email": "Email must be a valid email address.",
    "any.required": "Email is required.",
  }),
  name: Joi.string().trim().optional().messages({
    "string.empty": "Name cannot be empty.",
    "any.required": "Name is required.",
  }),
  status: Joi.string().valid("Active", "Inactive").optional().messages({
    "any.only": 'Status must be either "Active" or "Inactive".',
  }),
  avatar: Joi.string().uri().optional().messages({
    "string.uri": "Avatar must be a valid URI.",
  }),
  role: Joi.array().items(Joi.string()).optional(),
  isValided: Joi.boolean().optional(),
  alreadyLogin: Joi.boolean().optional(),
});

router.patch(
  "/update/:keycloakId",
  avatarUpload.single("avatar"), // Handle avatar upload
  validateSchema(updateUserSchema),
  asyncHandler(userController.updateUser.bind(userController))
);

/**
 * @route PATCH /profile/:userId
 * @desc Update user profile by MongoDB ID (optimized for avatar updates)
 * @access Private
 */
router.patch(
  "/profile/:userId",
  avatarUpload.single("avatar"), // Handle avatar upload
  validateSchema(updateUserSchema),
  asyncHandler(userController.updateUserProfile.bind(userController))
);

// Schema for updating user and usager information
const updateUserAndUsagerSchema = Joi.object({
  // User fields
  email: Joi.string().email().optional(),
  name: Joi.string().min(1).max(100).optional(),
  status: Joi.string().optional(),
  avatar: Joi.string().optional(),
  role: Joi.string().optional(),
  isValided: Joi.boolean().optional(),
  alreadyLogin: Joi.boolean().optional(),

  // Usager fields
  matrimonial_status: Joi.string()
    .valid("Single", "Married", "Other")
    .optional(),
  level_of_education: Joi.string()
    .valid(
      "Self-taugh",
      "1st School Living Certificate",
      "GCE O Level/ CAP",
      "GCE A Level",
      "1st year Undergraduate",
      "2nd year undergraduate",
      "3rd year undergraduate",
      "Postgraduate +1year",
      "Masters",
      "PhD",
      "Other"
    )
    .optional(),
  mobile_no: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional()
    .allow("", null),
  birthdate: Joi.date().max("now").optional(),
  gender: Joi.string().optional(),
  function: Joi.string().optional(),

  // Location field with geospatial validation
  location: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    coordinates: Joi.object({
      type: Joi.string().valid("Point").default("Point"),
      coordinates: Joi.array()
        .items(Joi.number())
        .length(2)
        .custom((value, helpers) => {
          const [longitude, latitude] = value;

          if (longitude < -180 || longitude > 180) {
            return helpers.error("location.longitude.range");
          }

          if (latitude < -90 || latitude > 90) {
            return helpers.error("location.latitude.range");
          }

          return value;
        })
        .messages({
          "location.longitude.range": "Longitude must be between -180 and 180",
          "location.latitude.range": "Latitude must be between -90 and 90",
          "array.length":
            "Coordinates must contain exactly 2 elements [longitude, latitude]",
        })
        .optional(),
    }).optional(),
  }).optional(),
}).min(1); // At least one field must be provided

// Schema for updating user and company information
const updateUserAndCompanySchema = Joi.object({
  // User fields
  email: Joi.string().email().optional(),
  name: Joi.string().min(1).max(100).optional(),
  status: Joi.string().optional(),
  avatar: Joi.string().optional(),
  role: Joi.array().items(Joi.number()).optional(),
  isValided: Joi.boolean().optional(),
  alreadyLogin: Joi.boolean().optional(),
  mobile_no: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional()
    .allow("", null),
  gender: Joi.string().optional(),
  user_address: Joi.string().optional(),

  // Company/Organization fields
  legalName: Joi.string().min(2).max(200).optional(),
  commercialName: Joi.string().max(200).optional(),
  acronym: Joi.string().max(50).optional(),
  address: Joi.object({
    rue: Joi.string().max(200).optional(),
    rue2: Joi.string().max(200).optional(),
    city: Joi.string().max(100).optional(),
    state: Joi.string().max(100).optional(),
    country: Joi.string().max(100).optional(),
    postcode: Joi.string().max(20).optional(),
  }).optional(),
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional(),
  websiteUrl: Joi.string().uri().optional(),
  logoUrl: Joi.string().uri().optional(),
  description: Joi.string().max(2000).optional(),
  registrationNumber: Joi.string().max(100).optional(),
  taxId: Joi.string().max(100).optional(),
  foundingDate: Joi.date().max("now").optional(),

  // Company-specific fields
  sector: Joi.string().max(100).optional(),
  industryCode: Joi.string().max(20).optional(),
  numberOfEmployees: Joi.number().integer().min(0).optional(),
  annualRevenue: Joi.number().min(0).optional(),
  currency: Joi.string().max(10).optional(),
  capital: Joi.number().min(0).optional(),
  stockTicker: Joi.string().max(20).optional(),

  // UserOrganisation fields
  function: Joi.string().max(100).optional(),
  role: Joi.string().max(100).optional(),
}).min(1); // At least one field must be provided

/**
 * @route PUT /update/:userId
 * @desc Update user and usager information (legacy route)
 * @access Private
 */
router.put(
  "/update/:userId",
  avatarUpload.single("avatar"),
  validateSchema(updateUserAndUsagerSchema),
  userController.updateUserAndUsager
);

/**
 * @route PUT /update/company/:userId
 * @desc Update user and company information
 * @access Private
 */
router.put(
  "/update/company/:userId",
  avatarUpload.single("avatar"),
  validateSchema(updateUserAndCompanySchema),
  userController.updateUserAndCompany
);

/**
 * @route GET /me/:userId
 * @desc Get user information with organization details (company or institution)
 * @access Private
 */
router.get("/me/:userId", userController.getUserWithCompany);

// Schema for updating institution profile
const updateInstitutionProfileSchema = Joi.object({
  // Institution Information
  name: Joi.string().min(2).max(100).optional().messages({
    "string.min": "name must be at least 2 characters",
    "string.max": "name cannot exceed 100 characters",
  }),
  email: Joi.string().email().optional().messages({
    "string.email": "please provide a valid email address",
  }),
  phoneNumber: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional()
    .messages({
      "string.pattern.base": "please provide a valid phone number",
    }),
  status: Joi.string().valid("Active", "Inactive").optional().messages({
    "any.only": 'status must be "Active" or "Inactive"',
  }),
  type: Joi.string()
    .valid("Financing", "Grant", "Support")
    .optional()
    .messages({
      "any.only": 'type must be "Financing", "Grant" or "Support"',
    }),

  // Address Information - corresponding to the fields of the interface
  address: Joi.object({
    rue: Joi.string().max(200).optional().allow(""), // Address Line 1
    rue2: Joi.string().max(200).optional().allow(""), // Address Line 2
    city: Joi.string().max(100).optional().allow(""),
    state: Joi.string().max(100).optional().allow(""),
    country: Joi.string().max(100).optional().allow(""),
    postcode: Joi.string().max(20).optional().allow(""),
  }).optional(),

  // Customization (Logo & Signature) - complete file upload management
  customization: Joi.object({
    logo: Joi.alternatives()
      .try(
        Joi.string().uri().allow(""),
        Joi.string().allow(""),
        Joi.allow(null)
      )
      .optional()
      .messages({
        "string.uri": "logo must be a valid URL",
      }),
    signature: Joi.alternatives()
      .try(
        Joi.string().uri().allow(""),
        Joi.string().allow(""),
        Joi.allow(null)
      )
      .optional()
      .messages({
        "string.uri": "signature must be a valid URL",
      }),
  }).optional(),

  // Description
  description: Joi.string().max(2000).optional().allow("").messages({
    "string.max": "description cannot exceed 2000 characters.",
  }),

  // Special actions for logo and signature
  logoAction: Joi.string().valid("change", "remove").optional().messages({
    "any.only": "action must be 'change' or 'remove'",
  }),
  signatureAction: Joi.string().valid("change", "remove").optional().messages({
    "any.only": "action must be 'change' or 'remove'",
  }),
}).min(1); // At least one field must be provided

// Schema for updating employee profile
const updateEmployeeProfileSchema = Joi.object({
  // User fields
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  avatar: Joi.string().uri().optional(),

  // Employee fields
  isAdmin: Joi.boolean().optional(),
  address: Joi.object({
    rue: Joi.string().max(200).optional().allow(""),
    rue2: Joi.string().max(200).optional().allow(""), // Address Line 2
    city: Joi.string().max(100).optional().allow(""),
    state: Joi.string().max(100).optional().allow(""),
    country: Joi.string().max(100).optional().allow(""),
    postcode: Joi.string().max(20).optional().allow(""),
  }).optional(),
  function: Joi.string().max(100).optional().allow(""),
  institutionId: Joi.string().optional(), // MongoDB ObjectId as string
}).min(1); // At least one field must be provided

/**
 * @route GET /institution/profile/:userId
 * @desc get institution profile for an employee
 * @access Private (Employee)
 */
router.get(
  "/institution/profile/:userId",
  asyncHandler(userController.getInstitutionProfile.bind(userController))
);

/**
 * @route PUT /institution/profile/:userId
 * @desc update institution profile (admin only) - supports both JSON and FormData with file uploads
 * @access Private (Admin only)
 */
router.put(
  "/institution/profile/:userId",
  institutionUpload.fields([
    { name: "logo", maxCount: 1 },
    { name: "signature", maxCount: 1 },
  ]), // Handle file uploads for logo and signature
  validateSchema(updateInstitutionProfileSchema),
  asyncHandler(userController.updateInstitutionProfile.bind(userController))
);

/**
 * @route PUT /employee/profile/:userId
 * @desc update employee profile (basic user info)
 * @access Private (Employee)
 */
router.put(
  "/employee/profile/:userId",
  avatarUpload.single("avatar"), // Handle avatar upload
  validateSchema(updateEmployeeProfileSchema),
  asyncHandler(userController.updateEmployeeProfile.bind(userController))
);

/**
 * @route POST /institution/logo/upload/:userId
 * @desc upload institution logo (admin only)
 * @access Private (Admin only)
 */
router.post(
  "/institution/logo/upload/:userId",
  institutionUpload.single("logo"), // 'logo' is the name of the field in the form
  asyncHandler(userController.uploadInstitutionLogo.bind(userController))
);

/**
 * @route POST /institution/signature/upload/:userId
 * @desc upload institution signature (admin only)
 * @access Private (Admin only)
 */
router.post(
  "/institution/signature/upload/:userId",
  institutionUpload.single("signature"),
  asyncHandler(userController.uploadInstitutionSignature.bind(userController))
);

/**
 * @route DELETE /institution/logo/remove/:userId
 * @desc delete institution logo (admin only)
 * @access Private (Admin only)
 */
router.delete(
  "/institution/logo/remove/:userId",
  asyncHandler(userController.removeInstitutionLogo.bind(userController))
);

/**
 * @route DELETE /institution/signature/remove/:userId
 * @desc delete institution signature (admin only)
 * @access Private (Admin only)
 */
router.delete(
  "/institution/signature/remove/:userId",
  asyncHandler(userController.removeInstitutionSignature.bind(userController))
);

// === ROUTES FOR USER AVATAR MANAGEMENT ===

/**
 * @route POST /avatar/upload/:userId
 * @desc upload user avatar
 * @access Private
 */
router.post(
  "/avatar/upload/:userId",
  avatarUpload.single("avatar"),
  asyncHandler(userController.uploadUserAvatar.bind(userController))
);

/**
 * @route DELETE /avatar/remove/:userId
 * @desc remove user avatar
 * @access Private
 */
router.delete(
  "/avatar/remove/:userId",
  asyncHandler(userController.removeUserAvatar.bind(userController))
);

/**
 * @route GET /profile/completion/:userId
 * @desc get profile completion status for user (usager or employee)
 * @access Private
 */
router.get(
  "/profile/completion/:userId",
  asyncHandler(userController.getProfileCompletionStatus.bind(userController))
);

module.exports = router;
