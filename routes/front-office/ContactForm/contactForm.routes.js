const express = require("express");
const router = express.Router();
const contactFormController = require("../../../controllers/contactForm.controller");
const asyncHandler = require("../../../middlewares/asyncHandler");

/**
 * @swagger
 * /api/front-office/contact-form:
 *   post:
 *     summary: Create a new contact form submission
 *     description: Submit a demo request through the contact form
 *     tags: [Contact Form]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - workEmail
 *               - organization
 *               - country
 *               - measurementGoal
 *             properties:
 *               fullName:
 *                 type: string
 *                 description: Full name of the requester
 *                 example: "John Doe"
 *               workEmail:
 *                 type: string
 *                 format: email
 *                 description: Work email address
 *                 example: "john.doe@company.com"
 *               organization:
 *                 type: string
 *                 description: Name of the organization
 *                 example: "ACME Corporation"
 *               country:
 *                 type: string
 *                 description: Country of the organization
 *                 example: "France"
 *               measurementGoal:
 *                 type: string
 *                 description: Description of what the user wants to measure (e.g., completion, beneficiaries, LNOB, SDG...)
 *                 example: "We want to measure our program completion rate and beneficiaries impact on SDG goals"
 *     responses:
 *       201:
 *         description: Contact form created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Contact form created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     fullName:
 *                       type: string
 *                     workEmail:
 *                       type: string
 *                     organization:
 *                       type: string
 *                     country:
 *                       type: string
 *                     measurementGoal:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [pending, contacted, demo_scheduled, completed, cancelled]
 *                     isProcessed:
 *                       type: boolean
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid data provided
 *       500:
 *         description: Server error
 */
/**
 * @route POST /
 * @desc Create a new contact form submission
 * @access Public
 */
router.post("/", asyncHandler(contactFormController.createContactForm));

/**
 * @swagger
 * /api/front-office/contact-form:
 *   get:
 *     summary: Get all contact form submissions
 *     description: Retrieve all contact form submissions with optional filtering and pagination
 *     tags: [Contact Form]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, contacted, demo_scheduled, completed, cancelled]
 *         description: Filter by submission status
 *       - in: query
 *         name: isProcessed
 *         schema:
 *           type: boolean
 *         description: Filter by processed status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Contact forms retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Server error
 */
/**
 * @route GET /
 * @desc Get all contact forms with optional filtering and pagination
 * @access Public (should be protected in production)
 * @query {string} status - Filter by status (pending, contacted, demo_scheduled, completed, cancelled)
 * @query {boolean} isProcessed - Filter by processed status
 * @query {number} page - Page number for pagination
 * @query {number} limit - Items per page
 * @query {string} sortBy - Field to sort by
 * @query {string} sortOrder - Sort order (asc, desc)
 */
router.get("/", asyncHandler(contactFormController.getAllContactForms));

/**
 * @swagger
 * /api/front-office/contact-form/stats/summary:
 *   get:
 *     summary: Get contact form statistics
 *     description: Retrieve statistics about contact form submissions grouped by status
 *     tags: [Contact Form]
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       description: Total number of submissions
 *                       example: 150
 *                     byStatus:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Status name
 *                             example: "pending"
 *                           count:
 *                             type: integer
 *                             description: Number of submissions with this status
 *                             example: 45
 *       500:
 *         description: Server error
 */
/**
 * @route GET /stats/summary
 * @desc Get contact form statistics
 * @access Public (should be protected in production)
 */
router.get("/stats/summary", asyncHandler(contactFormController.getStatistics));

/**
 * @swagger
 * /api/front-office/contact-form/{id}:
 *   get:
 *     summary: Get contact form by ID
 *     description: Retrieve a specific contact form submission by its ID
 *     tags: [Contact Form]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact form ID
 *     responses:
 *       200:
 *         description: Contact form retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       404:
 *         description: Contact form not found
 *       500:
 *         description: Server error
 */
/**
 * @route GET /:id
 * @desc Get contact form by ID
 * @access Public (should be protected in production)
 * @param {string} id - Contact form ID
 */
router.get("/:id", asyncHandler(contactFormController.getContactFormById));

/**
 * @swagger
 * /api/front-office/contact-form/{id}:
 *   patch:
 *     summary: Update contact form
 *     description: Update the status, processing state, or notes of a contact form submission
 *     tags: [Contact Form]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Contact form ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, contacted, demo_scheduled, completed, cancelled]
 *                 description: New status for the submission
 *               isProcessed:
 *                 type: boolean
 *                 description: Mark as processed or not
 *               notes:
 *                 type: string
 *                 description: Internal notes about the submission
 *     responses:
 *       200:
 *         description: Contact form updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *       404:
 *         description: Contact form not found
 *       500:
 *         description: Server error
 */
/**
 * @route PATCH /:id
 * @desc Update contact form
 * @access Public (should be protected in production)
 * @param {string} id - Contact form ID
 */
router.patch("/:id", asyncHandler(contactFormController.updateContactForm));

module.exports = router;
