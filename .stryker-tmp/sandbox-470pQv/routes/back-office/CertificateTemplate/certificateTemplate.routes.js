// @ts-nocheck
const express = require("express");
const router = express.Router();
const {
  certificateTemplateController,
} = require("../../../controllers/certificateTemplate.controller");
const {
  secureUploadMiddleware,
} = require("../../../middlewares/secureUpload.middleware");
const asyncHandler = require("../../../middlewares/asyncHandler");

/**
 * @route GET /certificate-templates
 * @desc Get all certificate templates
 * @access Admin
 */
router.get("/", asyncHandler(certificateTemplateController.getAllTemplates));

/**
 * @route GET /certificate-templates/:id
 * @desc Get certificate template by ID
 * @access Admin
 */
router.get("/:id", asyncHandler(certificateTemplateController.getTemplateById));

/**
 * @route POST /certificate-templates
 * @desc Create a new certificate template with images
 * @access Admin
 */
router.post(
  "/",
  secureUploadMiddleware,
  asyncHandler(certificateTemplateController.saveTemplateWithImages)
);

/**
 * @route PUT /certificate-templates/:id
 * @desc Update an existing certificate template with images
 * @access Admin
 */
router.put(
  "/:id",
  secureUploadMiddleware,
  asyncHandler(certificateTemplateController.saveTemplateWithImages)
);

/**
 * @route DELETE /certificate-templates/:id
 * @desc Delete a certificate template
 * @access Admin
 */
router.delete(
  "/:id",
  asyncHandler(certificateTemplateController.deleteTemplate)
);

/**
 * @route POST /certificate-templates/context
 * @desc Get template for a specific context (institution, program)
 * @access Admin
 */
router.post(
  "/context",
  asyncHandler(certificateTemplateController.getTemplateForContext)
);

/**
 * @route GET /certificate-templates/images/:type
 * @desc Get list of images by type (logo, signature, partner)
 * @access Admin
 */
router.get(
  "/images/:type",
  asyncHandler(certificateTemplateController.getImagesByType)
);

module.exports = router;
