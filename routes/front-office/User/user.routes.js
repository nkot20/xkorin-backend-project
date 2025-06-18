const Joi = require('joi');
const express = require('express');
const personRepository = require('../../../repositories/PersonRepository');
const companyRepository = require('../../../repositories/CompanyRepository');
const router = express.Router();
const logger = require('../../../logger');
const authMiddleware = require('../../../middlewares/authenticate.middleware');
const validateSchema = require("../../../middlewares/validationSchema");
const userController = require('../../../controllers/user.controller');
const asyncHandler = require('../../../middlewares/asyncHandler');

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
  email: Joi.string().email().trim().optional()
    .messages({
      'string.empty': 'Email cannot be empty.',
      'string.email': 'Email must be a valid email address.',
      'any.required': 'Email is required.'
    }),
  name: Joi.string().trim().optional()
    .messages({
      'string.empty': 'Name cannot be empty.',
      'any.required': 'Name is required.'
    }),
  status: Joi.string().valid('Active', 'Inactive').optional()
    .messages({
      'any.only': 'Status must be either "Active" or "Inactive".'
    }),
  avatar: Joi.string().uri().optional()
    .messages({
      'string.uri': 'Avatar must be a valid URI.'
    }),
  role: Joi.array().items(Joi.string()).optional(),
  isValided: Joi.boolean().optional(),
  alreadyLogin: Joi.boolean().optional(),
});

router.patch(
    '/update/:keycloakId',
    validateSchema(updateUserSchema),
    asyncHandler(userController.updateUser.bind(userController))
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
  matrimonial_status: Joi.string().valid('Single', 'Married', 'Others').optional(),
  level_of_education: Joi.string().valid(
    'Self-taugh', 
    '1st School Living Certificate', 
    'GCE O Level/ CAP', 
    'GCE A Level', 
    '1st year Undergraduate', 
    '2nd year undergraduate', 
    '3rd year undergraduate', 
    'Postgraduate +1year', 
    'Masters', 
    'PhD', 
    'Other'
  ).optional(),
  mobile_no: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional().allow('', null),
  birthdate: Joi.date().max('now').optional(),
  gender: Joi.string().optional(),
  function: Joi.string().optional(),
  
  // Localization field with geospatial validation
  localization: Joi.object({
    name: Joi.string().min(1).max(100).optional(),
    coordinates: Joi.object({
      type: Joi.string().valid('Point').default('Point'),
      coordinates: Joi.array()
        .items(Joi.number())
        .length(2)
        .custom((value, helpers) => {
          const [longitude, latitude] = value;
          
          if (longitude < -180 || longitude > 180) {
            return helpers.error('localization.longitude.range');
          }
          
          if (latitude < -90 || latitude > 90) {
            return helpers.error('localization.latitude.range');
          }
          
          return value;
        })
        .messages({
          'localization.longitude.range': 'La longitude doit être comprise entre -180 et 180',
          'localization.latitude.range': 'La latitude doit être comprise entre -90 et 90',
          'array.length': 'Les coordonnées doivent contenir exactement 2 éléments [longitude, latitude]'
        })
        .optional()
    }).optional()
  }).optional()
}).min(1); // Au moins un champ doit être fourni

/**
 * @route PUT /update/:userId
 * @desc Update user and usager information
 * @access Private
 */
router.put('/update/:userId', 
  validateSchema(updateUserAndUsagerSchema), 
  userController.updateUserAndUsager
);

/**
 * @route GET /me/:userId
 * @desc Get user information with company details
 * @access Private
 */
router.get('/me/:userId', userController.getUserWithCompany);

module.exports = router;
