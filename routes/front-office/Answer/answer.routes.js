const Joi = require('joi');
const express = require('express');
const answerService = require('../../../services/AnswerService');
const router = express.Router();
const logger = require('../../../logger');
const authMiddleware = require('../../../middlewares/authenticate.middleware');
const validateSchema = require('../../../middlewares/validationSchema');
const asyncHandler = require('../../../middlewares/asyncHandler');
const answerController = require('../../../controllers/answer.controller');

const questionOptionSchema = Joi.object({
    questionId: Joi.string().required(),
    optionId: Joi.string().required(),
    examId: Joi.string().required(),
    lastImprintQuestion: Joi.boolean().required(),
});

const schemaAnswer = Joi.array().items(questionOptionSchema);

/**
 * @route POST /create
 * @desc Create answers for questions
 * @access Public
 * @param {Array} body - Array of answer objects containing questionId, optionId, and examId
 */
router.post(
    '/create',
    validateSchema(schemaAnswer), 
    asyncHandler(answerController.Create)
);

/**
 * @route POST /create-single-answer
 * @desc Create answers for questions
 * @access Public
 * @param {Array} body - Array of answer objects containing questionId, optionId, and examId
 */
router.post(
    '/create-single-answer',
    validateSchema(questionOptionSchema),
    asyncHandler(answerController.CreateSingleAnswer)
);

/**
 * @route GET /debug-exam-completion/:examId
 * @desc Debug endpoint to check exam completion status
 * @access Public
 * @param {string} examId - The exam ID to check
 */
router.get(
    '/debug-exam-completion/:examId',
    asyncHandler(answerController.DebugExamCompletion)
);

module.exports = router;
