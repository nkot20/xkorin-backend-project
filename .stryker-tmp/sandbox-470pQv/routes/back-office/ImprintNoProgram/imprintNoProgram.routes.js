// @ts-nocheck
const express = require('express');
const router = express.Router();
const asyncHandler = require('../../../middlewares/asyncHandler');
const imprintNoProgramController = require('../../../controllers/imprintNoProgram.controller');

/**
 * @route POST /create
 * @desc Create a new imprint without a program
 * @access Public
 */
router.post(
    '/create',
    asyncHandler(imprintNoProgramController.createImprintNoProgram)
);


/**
 * @route GET /:id
 * @desc Get imprint without program by ID
 * @access Public
 */
router.get(
    '/:id',
    asyncHandler(imprintNoProgramController.getImprintNoProgramById)
);

/**
 * @route GET /all
 * @desc Get all imprints without program
 * @access Public
 */
router.get(
    '/',
    asyncHandler(imprintNoProgramController.getAllImprintsNoProgram)
);

module.exports = router;