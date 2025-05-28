// @ts-nocheck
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

router.put('/update/:userId', userController.updateUserAndUsager);

router.get('/me/:userId', userController.getUserWithCompany);
module.exports = router;
