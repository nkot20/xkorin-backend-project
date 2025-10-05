const certificateTemplateService = require("../services/CertificateTemplateService");
const logger = require("../logger");
const fs = require("fs");
const path = require("path");
const { processFile } = require("../middlewares/secureUpload.middleware");

/**
 * Error response handler
 * @param {Object} res - Express response object
 * @param {Error} error - Error object
 * @param {String} lang - Language code for error message
 */
const handleErrorResponse = (res, error, lang = "fr") => {
  const statusCode = error.statusCode || 500;
  const message =
    error.message ||
    (lang === "fr" ? "Une erreur est survenue" : "An error occurred");

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

/**
 * Controller for certificate template operations
 */
class CertificateTemplateController {
  /**
   * Get all certificate templates
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllTemplates(req, res) {
    try {
      const templates = await certificateTemplateService.getAllTemplates();
      return res.status(200).json({ templates });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Get template by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTemplateById(req, res) {
    try {
      const { id } = req.params;
      const template = await certificateTemplateService.getTemplateById(id);
      return res.status(200).json({ template });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Create or update a certificate template with images
   * Handles both creation and update in a single method - optimized version
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async saveTemplateWithImages(req, res) {
    try {
      // Get template data from templateData field (JSON stringify)
      let templateData;
      try {
        templateData = JSON.parse(req.body.templateData || "{}");
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid template data format",
        });
      }

      // Initialize template structure once
      if (!templateData.logos) templateData.logos = {};
      if (!templateData.technicalReferent) templateData.technicalReferent = {};
      if (!templateData.coordinator) templateData.coordinator = {};

      // Process uploaded files in a single pass
      if (req.files) {
        const fileMapping = {
          mainLogo: { target: templateData.logos, key: "main" },
          partnerLogo: { target: templateData.logos, key: "partner" },
          technicalReferentSignature: {
            target: templateData.technicalReferent,
            key: "signature",
          },
          coordinatorSignature: {
            target: templateData.coordinator,
            key: "signature",
          },
        };

        // Process all files in one loop
        Object.entries(req.files).forEach(([fieldName, files]) => {
          if (files && files[0] && fileMapping[fieldName]) {
            const { target, key } = fileMapping[fieldName];
            target[key] = processFile(files[0]);
          }
        });
      }

      let result;
      const templateId = req.params.id;

      // Create or update based on ID presence
      if (templateId) {
        // Update existing template
        result = await certificateTemplateService.updateTemplate(
          templateId,
          templateData
        );
        return res.status(200).json({
          success: true,
          message: "Template updated successfully",
          template: result,
        });
      } else {
        // Create new template
        result = await certificateTemplateService.createTemplate(templateData);
        return res.status(201).json({
          success: true,
          message: "Template created successfully",
          template: result,
        });
      }
    } catch (error) {
      logger.error(`Error while saving template: ${error.message}`);
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Delete a certificate template
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteTemplate(req, res) {
    try {
      const { id } = req.params;
      const result = await certificateTemplateService.deleteTemplate(id);

      return res.status(200).json({
        success: true,
        message: "Template deleted successfully",
      });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Get template for a specific context
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTemplateForContext(req, res) {
    try {
      const { institutionId, programId } = req.body;
      const template = await certificateTemplateService.getTemplateForContext({
        institutionId,
        programId,
      });

      return res.status(200).json({ template });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Get a list of available images by type
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getImagesByType(req, res) {
    try {
      const { type } = req.params;

      // Validate type parameter
      const validTypes = ["logo", "signature", "partner"];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: `Invalid type. Must be one of: ${validTypes.join(", ")}`,
        });
      }

      let dirPath;

      // Set directory based on type
      switch (type) {
        case "logo":
          dirPath = "./public/logos/";
          break;
        case "signature":
          dirPath = "./public/signatures/";
          break;
        case "partner":
          dirPath = "./public/partners/";
          break;
        default:
          dirPath = "./public/uploads/";
      }

      // Check if directory exists
      if (!fs.existsSync(dirPath)) {
        return res.status(200).json({
          success: true,
          images: [],
        });
      }

      // Read directory files
      const files = fs.readdirSync(dirPath);

      // Filter to keep only images
      const images = files
        .filter((file) => {
          const extension = path.extname(file).toLowerCase();
          return [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"].includes(
            extension
          );
        })
        .map((file) => {
          const relativePath = `${dirPath.replace("./public", "")}${file}`;
          return {
            name: file,
            path: `.${relativePath}`, // Absolute path
            publicPath: relativePath, // Relative path for display
          };
        });

      return res.status(200).json({
        success: true,
        images,
      });
    } catch (error) {
      logger.error(`Error while retrieving images: ${error.message}`);
      handleErrorResponse(res, error, req.lang);
    }
  }
}

module.exports = {
  certificateTemplateController: new CertificateTemplateController(),
};
