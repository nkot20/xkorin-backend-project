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
  gender: Joi.string().allow("", null).optional(),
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

// Unified schema for updating user and organization (company or institution)
const updateUserAndOrganizationSchema = Joi.object({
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
    .allow("", null)
    .optional(),
  gender: Joi.string().allow("", null).optional(),

  // Organization common fields
  organizationEmail: Joi.string().email().optional(),
  legalName: Joi.string().min(2).max(200).optional(),
  commercialName: Joi.string().max(200).optional(),
  acronym: Joi.string().max(50).optional(),
  address: Joi.object({
    rue: Joi.string().max(200).optional().allow("", null),
    rue2: Joi.string().max(200).optional().allow("", null),
    city: Joi.string().max(100).optional().allow("", null),
    state: Joi.string().max(100).optional().allow("", null),
    country: Joi.string().max(100).optional().allow("", null),
    postcode: Joi.string().max(20).optional().allow("", null),
  })
    .optional()
    .unknown(true),
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional(),
  websiteUrl: Joi.string().uri().optional(),
  logoUrl: Joi.string().uri().optional(),
  description: Joi.string().max(2000).optional(),
  registrationNumber: Joi.string().max(100).optional(),
  taxId: Joi.string().max(100).optional(),
  foundingDate: Joi.date().max("now").optional(),

  // Company-specific optional fields
  sector: Joi.string().max(100).optional(),
  industryCode: Joi.string().max(20).optional(),
  numberOfEmployees: Joi.number().integer().min(0).optional(),
  annualRevenue: Joi.number().min(0).optional(),
  currency: Joi.string().max(10).optional(),
  capital: Joi.number().min(0).optional(),
  stockTicker: Joi.string().max(20).optional(),

  // Institution-specific optional fields
  type: Joi.string().valid("Financing", "Grant", "Support").optional(),
  champ: Joi.string().max(200).optional(),
  missionStatement: Joi.string().max(2000).optional(),
  visionStatement: Joi.string().max(2000).optional(),
  fundingSources: Joi.array().items(Joi.string()).optional(),
  geographicScope: Joi.string().max(500).optional(),
  isNonProfit: Joi.boolean().optional(),

  // UserOrganisation fields
  function: Joi.string().max(100).optional(),
  roleUserOrg: Joi.string().max(100).optional(),
  profil_id: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      "string.pattern.base": "profil_id must be a valid MongoDB ObjectId",
    }),
  subCategoryId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional()
    .messages({
      "string.pattern.base": "subCategoryId must be a valid MongoDB ObjectId",
    }),
}).min(1);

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
  gender: Joi.string().allow("", null).optional(),

  // Company/Organization fields
  legalName: Joi.string().min(2).max(200).optional(),
  commercialName: Joi.string().max(200).optional(),
  acronym: Joi.string().max(50).optional(),
  address: Joi.object({
    rue: Joi.string().max(200).optional().allow("", null),
    rue2: Joi.string().max(200).optional().allow("", null),
    city: Joi.string().max(100).optional().allow("", null),
    state: Joi.string().max(100).optional().allow("", null),
    country: Joi.string().max(100).optional().allow("", null),
    postcode: Joi.string().max(20).optional().allow("", null),
  })
    .optional()
    .unknown(true),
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

// Schema for updating user and institution information
const updateUserAndInstitutionSchema = Joi.object({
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
  gender: Joi.string().allow("", null).optional(),

  // Institution/Organization fields
  legalName: Joi.string().min(2).max(200).optional(),
  commercialName: Joi.string().max(200).optional(),
  acronym: Joi.string().max(50).optional(),
  address: Joi.object({
    rue: Joi.string().max(200).optional().allow("", null),
    rue2: Joi.string().max(200).optional().allow("", null),
    city: Joi.string().max(100).optional().allow("", null),
    state: Joi.string().max(100).optional().allow("", null),
    country: Joi.string().max(100).optional().allow("", null),
    postcode: Joi.string().max(20).optional().allow("", null),
  })
    .optional()
    .unknown(true),
  phone: Joi.string()
    .pattern(/^\+?[1-9]\d{1,14}$/)
    .optional(),
  websiteUrl: Joi.string().uri().optional(),
  logoUrl: Joi.string().uri().optional(),
  description: Joi.string().max(2000).optional(),
  registrationNumber: Joi.string().max(100).optional(),
  taxId: Joi.string().max(100).optional(),
  foundingDate: Joi.date().max("now").optional(),

  // Institution-specific fields
  type: Joi.string().valid("Financing", "Grant", "Support").optional(),
  champ: Joi.string().max(200).optional(),
  missionStatement: Joi.string().max(2000).optional(),
  visionStatement: Joi.string().max(2000).optional(),
  fundingSources: Joi.array().items(Joi.string()).optional(),
  geographicScope: Joi.string().max(500).optional(),
  isNonProfit: Joi.boolean().optional(),

  // UserOrganisation fields
  function: Joi.string().max(100).optional(),
  role: Joi.string().max(100).optional(),
}).min(1); // At least one field must be provided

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
 * @swagger
 * /user/update/company/{userId}:
 *   put:
 *     summary: Mettre à jour les informations utilisateur et entreprise
 *     description: Met à jour les informations d'un utilisateur et de son entreprise associée. Supporte l'upload d'avatar et la mise à jour des données utilisateur et entreprise.
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID MongoDB de l'utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               # Champs utilisateur
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Adresse email de l'utilisateur
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Nom de l'utilisateur
 *               status:
 *                 type: string
 *                 description: Statut de l'utilisateur
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Fichier avatar de l'utilisateur (image, max 2MB)
 *               role:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Rôles de l'utilisateur
 *               isValided:
 *                 type: boolean
 *                 description: Utilisateur validé ou non
 *               alreadyLogin:
 *                 type: boolean
 *                 description: Premier login effectué ou non
 *               mobile_no:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Numéro de téléphone mobile
 *               gender:
 *                 type: string
 *                 description: Genre de l'utilisateur
 *               # Champs entreprise
 *               legalName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *                 description: Nom légal de l'entreprise
 *               commercialName:
 *                 type: string
 *                 maxLength: 200
 *                 description: Nom commercial de l'entreprise
 *               acronym:
 *                 type: string
 *                 maxLength: 50
 *                 description: Acronyme de l'entreprise
 *               address:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                     maxLength: 200
 *                     description: Rue principale
 *                   rue2:
 *                     type: string
 *                     maxLength: 200
 *                     description: Complément d'adresse
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                     description: Ville
 *                   state:
 *                     type: string
 *                     maxLength: 100
 *                     description: État/Région
 *                   country:
 *                     type: string
 *                     maxLength: 100
 *                     description: Pays
 *                   postcode:
 *                     type: string
 *                     maxLength: 20
 *                     description: Code postal
 *                 description: Adresse de l'entreprise
 *               phone:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Téléphone de l'entreprise
 *               websiteUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du site web
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du logo
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Description de l'entreprise
 *               registrationNumber:
 *                 type: string
 *                 maxLength: 100
 *                 description: Numéro d'enregistrement
 *               taxId:
 *                 type: string
 *                 maxLength: 100
 *                 description: Identifiant fiscal
 *               foundingDate:
 *                 type: string
 *                 format: date
 *                 description: Date de fondation
 *               sector:
 *                 type: string
 *                 maxLength: 100
 *                 description: Secteur d'activité
 *               industryCode:
 *                 type: string
 *                 maxLength: 20
 *                 description: Code industrie
 *               numberOfEmployees:
 *                 type: integer
 *                 minimum: 0
 *                 description: Nombre d'employés
 *               annualRevenue:
 *                 type: number
 *                 minimum: 0
 *                 description: Chiffre d'affaires annuel
 *               currency:
 *                 type: string
 *                 maxLength: 10
 *                 description: Devise
 *               capital:
 *                 type: number
 *                 minimum: 0
 *                 description: Capital social
 *               stockTicker:
 *                 type: string
 *                 maxLength: 20
 *                 description: Symbole boursier
 *               # Champs UserOrganisation
 *               function:
 *                 type: string
 *                 maxLength: 100
 *                 description: Fonction dans l'entreprise
 *               role:
 *                 type: string
 *                 maxLength: 100
 *                 description: Rôle dans l'entreprise
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               # Champs utilisateur
 *               email:
 *                 type: string
 *                 format: email
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               status:
 *                 type: string
 *               avatar:
 *                 type: string
 *               role:
 *                 type: array
 *                 items:
 *                   type: integer
 *               isValided:
 *                 type: boolean
 *               alreadyLogin:
 *                 type: boolean
 *               mobile_no:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *               gender:
 *                 type: string

 *               # Champs entreprise
 *               legalName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *               commercialName:
 *                 type: string
 *                 maxLength: 200
 *               acronym:
 *                 type: string
 *                 maxLength: 50
 *               address:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                     maxLength: 200
 *                   rue2:
 *                     type: string
 *                     maxLength: 200
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                   state:
 *                     type: string
 *                     maxLength: 100
 *                   country:
 *                     type: string
 *                     maxLength: 100
 *                   postcode:
 *                     type: string
 *                     maxLength: 20
 *               phone:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *               websiteUrl:
 *                 type: string
 *                 format: uri
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               registrationNumber:
 *                 type: string
 *                 maxLength: 100
 *               taxId:
 *                 type: string
 *                 maxLength: 100
 *               foundingDate:
 *                 type: string
 *                 format: date
 *               sector:
 *                 type: string
 *                 maxLength: 100
 *               industryCode:
 *                 type: string
 *                 maxLength: 20
 *               numberOfEmployees:
 *                 type: integer
 *                 minimum: 0
 *               annualRevenue:
 *                 type: number
 *                 minimum: 0
 *               currency:
 *                 type: string
 *                 maxLength: 10
 *               capital:
 *                 type: number
 *                 minimum: 0
 *               stockTicker:
 *                 type: string
 *                 maxLength: 20
 *               # Champs UserOrganisation
 *               function:
 *                 type: string
 *                 maxLength: 100
 *               role:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       200:
 *         description: Informations utilisateur et entreprise mises à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User and company information updated successfully"
 *                 user:
 *                   type: object
 *                   description: Informations utilisateur mises à jour
 *                 company:
 *                   type: object
 *                   description: Informations entreprise mises à jour
 *       400:
 *         description: Données de requête invalides
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Validation error"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       message:
 *                         type: string
 *       404:
 *         description: Utilisateur non trouvé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User not found"
 *       500:
 *         description: Erreur serveur interne
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

router.put(
  "/update/company/:userId",
  avatarUpload.single("avatar"),
  validateSchema(updateUserAndCompanySchema),
  userController.updateUserAndCompany
);

/**
 * @swagger
 * /user/update/institution/{userId}:
 *   put:
 *     summary: Mettre à jour les informations utilisateur et institution
 *     description: Met à jour les informations d'un utilisateur et de son institution associée. Supporte l'upload d'avatar et la mise à jour des données utilisateur et institution.
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID MongoDB de l'utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               # Champs utilisateur
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Adresse email de l'utilisateur
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Nom de l'utilisateur
 *               status:
 *                 type: string
 *                 description: Statut de l'utilisateur
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Fichier avatar de l'utilisateur (image, max 2MB)
 *               role:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Rôles de l'utilisateur
 *               isValided:
 *                 type: boolean
 *                 description: Utilisateur validé ou non
 *               alreadyLogin:
 *                 type: boolean
 *                 description: Premier login effectué ou non
 *               mobile_no:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Numéro de téléphone mobile
 *               gender:
 *                 type: string
 *                 description: Genre de l'utilisateur

 *                 description: Adresse de l'utilisateur
 *               # Champs institution
 *               legalName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *                 description: Nom légal de l'institution
 *               commercialName:
 *                 type: string
 *                 maxLength: 200
 *                 description: Nom commercial de l'institution
 *               acronym:
 *                 type: string
 *                 maxLength: 50
 *                 description: Acronyme de l'institution
 *               address:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                     maxLength: 200
 *                     description: Rue principale
 *                   rue2:
 *                     type: string
 *                     maxLength: 200
 *                     description: Complément d'adresse
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                     description: Ville
 *                   state:
 *                     type: string
 *                     maxLength: 100
 *                     description: État/Région
 *                   country:
 *                     type: string
 *                     maxLength: 100
 *                     description: Pays
 *                   postcode:
 *                     type: string
 *                     maxLength: 20
 *                     description: Code postal
 *                 description: Adresse de l'institution
 *               phone:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Téléphone de l'institution
 *               websiteUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du site web
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du logo
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Description de l'institution
 *               registrationNumber:
 *                 type: string
 *                 maxLength: 100
 *                 description: Numéro d'enregistrement
 *               taxId:
 *                 type: string
 *                 maxLength: 100
 *                 description: Identifiant fiscal
 *               foundingDate:
 *                 type: string
 *                 format: date
 *                 description: Date de fondation
 *               type:
 *                 type: string
 *                 enum: ["Financing", "Grant", "Support"]
 *                 description: Type d'institution
 *               champ:
 *                 type: string
 *                 maxLength: 200
 *                 description: Champ d'activité de l'institution
 *               missionStatement:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Déclaration de mission
 *               visionStatement:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Déclaration de vision
 *               fundingSources:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Sources de financement
 *               geographicScope:
 *                 type: string
 *                 maxLength: 500
 *                 description: Portée géographique
 *               isNonProfit:
 *                 type: boolean
 *                 description: Organisation à but non lucratif
 *               # Champs UserOrganisation
 *               function:
 *                 type: string
 *                 maxLength: 100
 *                 description: Fonction dans l'institution
 *               role:
 *                 type: string
 *                 maxLength: 100
 *                 description: Rôle dans l'institution
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               # Champs utilisateur
 *               email:
 *                 type: string
 *                 format: email
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               status:
 *                 type: string
 *               avatar:
 *                 type: string
 *               role:
 *                 type: array
 *                 items:
 *                   type: integer
 *               isValided:
 *                 type: boolean
 *               alreadyLogin:
 *                 type: boolean
 *               mobile_no:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *               gender:
 *                 type: string

 *               # Champs institution
 *               legalName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *               commercialName:
 *                 type: string
 *                 maxLength: 200
 *               acronym:
 *                 type: string
 *                 maxLength: 50
 *               address:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                     maxLength: 200
 *                   rue2:
 *                     type: string
 *                     maxLength: 200
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                   state:
 *                     type: string
 *                     maxLength: 100
 *                   country:
 *                     type: string
 *                     maxLength: 100
 *                   postcode:
 *                     type: string
 *                     maxLength: 20
 *               phone:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *               websiteUrl:
 *                 type: string
 *                 format: uri
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               registrationNumber:
 *                 type: string
 *                 maxLength: 100
 *               taxId:
 *                 type: string
 *                 maxLength: 100
 *               foundingDate:
 *                 type: string
 *                 format: date
 *               type:
 *                 type: string
 *                 enum: ["Financing", "Grant", "Support"]
 *               champ:
 *                 type: string
 *                 maxLength: 200
 *               missionStatement:
 *                 type: string
 *                 maxLength: 2000
 *               visionStatement:
 *                 type: string
 *                 maxLength: 2000
 *               fundingSources:
 *                 type: array
 *                 items:
 *                   type: string
 *               geographicScope:
 *                 type: string
 *                 maxLength: 500
 *               isNonProfit:
 *                 type: boolean
 *               # Champs UserOrganisation
 *               function:
 *                 type: string
 *                 maxLength: 100
 *               role:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       200:
 *         description: Informations utilisateur et institution mises à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User and institution information updated successfully"
 *                 user:
 *                   type: object
 *                   description: Informations utilisateur mises à jour
 *                 institution:
 *                   type: object
 *                   description: Informations institution mises à jour
 *       400:
 *         description: Données de requête invalides
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Validation error"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       message:
 *                         type: string
 *       404:
 *         description: Utilisateur non trouvé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User not found"
 *       500:
 *         description: Erreur serveur interne
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */

/**
 * @route PUT /update/institution/:userId
 * @desc Update user and institution information
 * @access Private
 */
router.put(
  "/update/institution/:userId",
  avatarUpload.single("avatar"),
  validateSchema(updateUserAndInstitutionSchema),
  userController.updateUserAndInstitution
);

/**
 * @swagger
 * /user/update/organization/{userId}:
 *   put:
 *     summary: Mettre à jour le profil utilisateur (company ou institution) - Route unifiée
 *     description: |
 *       Route unifiée pour mettre à jour les informations d'un utilisateur et de son organisation
 *       associée (company ou institution). La route détecte automatiquement le type d'organisation
 *       et applique les bonnes règles de validation et mise à jour.
 *
 *       **Fonctionnalités :**
 *       - Détection automatique du type d'organisation (company/institution)
 *       - Support de l'upload d'avatar
 *       - Validation des champs spécifiques à chaque type d'organisation
 *       - Mise à jour atomique des données utilisateur et organisation
 *     tags: [User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID MongoDB de l'utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               # Champs utilisateur communs
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Adresse email de l'utilisateur
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Nom de l'utilisateur
 *               status:
 *                 type: string
 *                 description: Statut de l'utilisateur
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Fichier avatar de l'utilisateur (image, max 2MB)
 *               role:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Rôles de l'utilisateur
 *               isValided:
 *                 type: boolean
 *                 description: Utilisateur validé ou non
 *               alreadyLogin:
 *                 type: boolean
 *                 description: Premier login effectué ou non
 *               mobile_no:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Numéro de téléphone mobile
 *               gender:
 *                 type: string
 *                 description: Genre de l'utilisateur

 *                 description: Adresse de l'utilisateur
 *
 *               # Champs organisation communs
 *               legalName:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 200
 *                 description: Nom légal de l'organisation
 *               commercialName:
 *                 type: string
 *                 maxLength: 200
 *                 description: Nom commercial de l'organisation
 *               acronym:
 *                 type: string
 *                 maxLength: 50
 *                 description: Acronyme de l'organisation
 *               address:
 *                 type: object
 *                 properties:
 *                   rue:
 *                     type: string
 *                     maxLength: 200
 *                     description: Rue principale
 *                   rue2:
 *                     type: string
 *                     maxLength: 200
 *                     description: Complément d'adresse
 *                   city:
 *                     type: string
 *                     maxLength: 100
 *                     description: Ville
 *                   state:
 *                     type: string
 *                     maxLength: 100
 *                     description: État/Région
 *                   country:
 *                     type: string
 *                     maxLength: 100
 *                     description: Pays
 *                   postcode:
 *                     type: string
 *                     maxLength: 20
 *                     description: Code postal
 *                 description: Adresse de l'organisation
 *               phone:
 *                 type: string
 *                 pattern: '^\+?[1-9]\d{1,14}$'
 *                 description: Téléphone de l'organisation
 *               websiteUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du site web
 *               logoUrl:
 *                 type: string
 *                 format: uri
 *                 description: URL du logo
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Description de l'organisation
 *               registrationNumber:
 *                 type: string
 *                 maxLength: 100
 *                 description: Numéro d'enregistrement
 *               taxId:
 *                 type: string
 *                 maxLength: 100
 *                 description: Identifiant fiscal
 *               foundingDate:
 *                 type: string
 *                 format: date
 *                 description: Date de fondation
 *
 *               # Champs spécifiques aux entreprises (company)
 *               sector:
 *                 type: string
 *                 maxLength: 100
 *                 description: Secteur d'activité (company uniquement)
 *               industryCode:
 *                 type: string
 *                 maxLength: 20
 *                 description: Code industrie (company uniquement)
 *               numberOfEmployees:
 *                 type: integer
 *                 minimum: 0
 *                 description: Nombre d'employés (company uniquement)
 *               annualRevenue:
 *                 type: number
 *                 minimum: 0
 *                 description: Chiffre d'affaires annuel (company uniquement)
 *               currency:
 *                 type: string
 *                 maxLength: 10
 *                 description: Devise (company uniquement)
 *               capital:
 *                 type: number
 *                 minimum: 0
 *                 description: Capital social (company uniquement)
 *               stockTicker:
 *                 type: string
 *                 maxLength: 20
 *                 description: Symbole boursier (company uniquement)
 *
 *               # Champs spécifiques aux institutions
 *               type:
 *                 type: string
 *                 enum: ["Financing", "Grant", "Support"]
 *                 description: Type d'institution (institution uniquement)
 *               champ:
 *                 type: string
 *                 maxLength: 200
 *                 description: Champ d'activité (institution uniquement)
 *               missionStatement:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Déclaration de mission (institution uniquement)
 *               visionStatement:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Déclaration de vision (institution uniquement)
 *               fundingSources:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Sources de financement (institution uniquement)
 *               geographicScope:
 *                 type: string
 *                 maxLength: 500
 *                 description: Portée géographique (institution uniquement)
 *               isNonProfit:
 *                 type: boolean
 *                 description: Organisation à but non lucratif (institution uniquement)
 *
 *               # Champs UserOrganisation
 *               function:
 *                 type: string
 *                 maxLength: 100
 *                 description: Fonction dans l'organisation
 *               roleUserOrg:
 *                 type: string
 *                 maxLength: 100
 *                 description: Rôle dans l'organisation
 *               profil_id:
 *                 type: array
 *                 items:
 *                   type: string
 *                   pattern: '^[0-9a-fA-F]{24}$'
 *                 description: Liste des IDs de profils (ObjectId MongoDB) associés à l'utilisateur dans l'organisation
 *                 example: ["507f1f77bcf86cd799439011", "507f191e810c19729de860ea"]
 *         application/json:
 *           schema:
 *             type: object
 *             description: Même structure que multipart/form-data mais sans l'upload de fichier
 *     responses:
 *       200:
 *         description: Profil utilisateur et organisation mis à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User and organization updated successfully"
 *                 user:
 *                   type: object
 *                   description: Information user updated
 *                 organization:
 *                   type: object
 *                   description: Information organization updated (company or institution)
 *                 userOrganisation:
 *                   type: object
 *                   description: Information user-organization (including profil_id populated)
 *                   properties:
 *                     _id:
 *                       type: string
 *                     function:
 *                       type: string
 *                     role:
 *                       type: string
 *                     profil_id:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           label:
 *                             type: string
 *                       description: List of profiles with their labels
 *                 organizationType:
 *                   type: string
 *                   enum: ["company", "institution"]
 *                   description: Type d'organisation détecté
 *             examples:
 *               company_update:
 *                 summary: Example response for a company
 *                 value:
 *                   message: "User and organization updated successfully"
 *                   organizationType: "company"
 *                   user:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a1"
 *                     name: "Jean Dupont"
 *                     email: "jean.dupont@example.com"
 *                   organization:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a2"
 *                     legalName: "Entreprise Dupont SARL"
 *                     sector: "Technologie"
 *                   userOrganisation:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a5"
 *                     function: "Directeur Technique"
 *                     role: "admin"
 *                     profil_id:
 *                       - _id: "507f1f77bcf86cd799439011"
 *                         label: "Développeur"
 *                       - _id: "507f191e810c19729de860ea"
 *                         label: "Chef de projet"
 *               institution_update:
 *                 summary: Example response for an institution
 *                 value:
 *                   message: "User and organization updated successfully"
 *                   organizationType: "institution"
 *                   user:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a3"
 *                     name: "Marie Martin"
 *                     email: "marie.martin@institution.org"
 *                   organization:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a4"
 *                     legalName: "Fondation pour l'Éducation"
 *                     type: "Grant"
 *                   userOrganisation:
 *                     _id: "60d5f484f1a2c8b1f8e4e1a6"
 *                     function: "Responsable Programme"
 *                     role: "employee"
 *                     profil_id:
 *                       - _id: "507f1f77bcf86cd799439012"
 *                         label: "Chargé de mission"
 *       400:
 *         description: Invalid request data or invalid profil_id
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 error:
 *                   type: string
 *                   example: "Validation error"
 *                 details:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       field:
 *                         type: string
 *                       message:
 *                         type: string
 *             examples:
 *               validation_error:
 *                 summary: Validation error
 *                 value:
 *                   error: "Validation error"
 *                   details:
 *                     - field: "email"
 *                       message: "Invalid email format"
 *               invalid_profil:
 *                 summary: Invalid profil_id
 *                 value:
 *                   message: "One or more profil_id are invalid."
 *       404:
 *         description: User or organization not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User not found"
 *       500:
  *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.put(
  "/update/organization/:userId",
  avatarUpload.single("avatar"),
  asyncHandler(userController.updateUserAndOrganization.bind(userController))
);

/**
 * @swagger
 * /api/front-office/user/me/{userId}:
 *   get:
 *     summary: Get user information with organization details
 *     description: Retrieve complete user information including organization details (company or institution) and user-organization relationship
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   description: User information (without sensitive fields)
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: User ID
 *                     name:
 *                       type: string
 *                       description: User name
 *                     email:
 *                       type: string
 *                       format: email
 *                       description: User email
 *                     gender:
 *                       type: string
 *                       description: User gender
 *                     mobile_no:
 *                       type: string
 *                       description: Mobile number
 *                     country_code:
 *                       type: string
 *                       description: Country code
 *                     avatar:
 *                       type: string
 *                       description: Avatar URL
 *                     role:
 *                       type: array
 *                       items:
 *                         type: number
 *                       description: User roles
 *                     isValided:
 *                       type: boolean
 *                       description: User validation status
 *                     alreadyLogin:
 *                       type: boolean
 *                       description: First login status
 *                     type:
 *                       type: string
 *                       enum: [institution, company, stakeholder]
 *                       description: User type
 *                     status:
 *                       type: string
 *                       enum: [Active, Inactive]
 *                       description: User status
 *                     cityId:
 *                       type: string
 *                       description: City ID reference
 *                     adresseId:
 *                       type: string
 *                       description: Address ID reference
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                 organization:
 *                   type: object
 *                   description: Organization information (Company or Institution)
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: Organization ID
 *                     self_organization:
 *                       type: boolean
 *                       description: Self organization flag
 *                     legalName:
 *                       type: string
 *                       description: Legal name
 *                     commercialName:
 *                       type: string
 *                       description: Commercial name
 *                     acronym:
 *                       type: string
 *                       description: Organization acronym
 *                     address:
 *                       type: object
 *                       description: Organization address
 *                     email:
 *                       type: string
 *                       format: email
 *                       description: Organization email
 *                     phone:
 *                       type: string
 *                       description: Organization phone
 *                     websiteUrl:
 *                       type: string
 *                       format: uri
 *                       description: Website URL
 *                     logoUrl:
 *                       type: string
 *                       format: uri
 *                       description: Logo URL
 *                     description:
 *                       type: string
 *                       description: Organization description
 *                     registrationNumber:
 *                       type: string
 *                       description: Registration number
 *                     taxId:
 *                       type: string
 *                       description: Tax ID
 *                     foundingDate:
 *                       type: string
 *                       format: date
 *                       description: Founding date
 *                     status:
 *                       type: string
 *                       description: Organization status
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                 userOrganisation:
 *                   type: object
 *                   description: User-Organization relationship
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: UserOrganisation ID
 *                     function:
 *                       type: string
 *                       description: User function in organization
 *                     role:
 *                       type: string
 *                       description: User role in organization
 *                     status:
 *                       type: string
 *                       description: Relationship status
 *                     profil_id:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Profile IDs associated with user organization
 *                     created_date:
 *                       type: string
 *                       format: date-time
 *                     updated_date:
 *                       type: string
 *                       format: date-time
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                 combinedUserData:
 *                   type: object
 *                   description: Combined user and organization data for compatibility
 *                   properties:
 *                     organization:
 *                       type: object
 *                       description: Organization data
 *                     userOrganisation:
 *                       type: object
 *                       description: User-organization relationship data including profil_id
 *       404:
 *         description: User not found or not associated with an organization
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not associated with an organization."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get("/me/:userId", userController.getUserWithCompany);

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
 * @swagger
 * /user/profile/completion/{userId}:
 *   get:
 *     summary: Get user profile completion status
 *     description: Retrieve the percentage of user profile completion with recommendations to improve the profile. Supports company and institution user types with the new User/UserOrganisation/Organization structure.
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID MongoDB of the user
 *       - in: query
 *         name: lang
 *         required: false
 *         schema:
 *           type: string
 *           enum: [en, fr]
 *           default: en
 *         description: Language for recommendations (english or french)
 *     responses:
 *       200:
 *         description: User profile completion status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 userType:
 *                   type: string
 *                   enum: [company, institution, basic]
 *                   description: User type determined by the User.type field
 *                 isComplete:
 *                   type: boolean
 *                   description: Indicates if all required fields are completed
 *                 completionPercentage:
 *                   type: integer
 *                   minimum: 0
 *                   maximum: 100
 *                   description: Percentage of profile completion
 *                 totalFields:
 *                   type: integer
 *                   description: Total number of fields (required + optional)
 *                 completedFields:
 *                   type: integer
 *                   description: Number of completed fields
 *                 requiredFields:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       description: Total number of required fields
 *                     completed:
 *                       type: integer
 *                       description: Number of completed required fields
 *                     missing:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: List of missing required fields
 *                 optionalFields:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       description: Total number of optional fields
 *                     completed:
 *                       type: integer
 *                       description: Number of completed optional fields
 *                     missing:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: List of missing optional fields
 *                 recommendations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       priority:
 *                         type: string
 *                         enum: [high, medium, low]
 *                         description: Priority of the recommendation
 *                       field:
 *                         type: string
 *                         description: Field to complete
 *                       label:
 *                         type: string
 *                         description: Recommendation message in the requested language
 *             examples:
 *               company_profile:
 *                 summary: Example for a company profile
 *                 value:
 *                   userType: "company"
 *                   isComplete: false
 *                   completionPercentage: 70
 *                   totalFields: 14
 *                   completedFields: 10
 *                   requiredFields:
 *                     total: 6
 *                     completed: 5
 *                     missing: ["phone"]
 *                   optionalFields:
 *                     total: 8
 *                     completed: 5
 *                     missing: ["logoUrl", "description", "websiteUrl"]
 *                   recommendations:
 *                     - priority: "high"
 *                       field: "phone"
 *                       label: "Please add the company's phone number"
 *                     - priority: "low"
 *                       field: "logoUrl"
 *                       label: "Add your company's logo"
 *               institution_profile:
 *                 summary: Example for an institution profile
 *                 value:
 *                   userType: "institution"
 *                   isComplete: true
 *                   completionPercentage: 85
 *                   totalFields: 15
 *                   completedFields: 13
 *                   requiredFields:
 *                     total: 6
 *                     completed: 6
 *                     missing: []
 *                   optionalFields:
 *                     total: 9
 *                     completed: 7
 *                     missing: ["registrationNumber", "taxId"]
 *                   recommendations:
 *                     - priority: "low"
 *                       field: "registrationNumber"
 *                       label: "Add your institution's registration number"
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "User not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get(
  "/profile/completion/:userId",
  asyncHandler(userController.getProfileCompletionStatus.bind(userController))
);

module.exports = router;
