const contactFormService = require("../services/ContactFormService");
const CustomError = require("../exceptions/CustomError");
const logger = require("../logger");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

/**
 * Controller for contact form operations
 */
class ContactFormController {
  /**
   * Create a new contact form submission
   * @route POST /contact-form
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Created contact form
   */
  async createContactForm(req, res) {
    try {
      const { fullName, workEmail, organization, country, measurementGoal } =
        req.body;

      const contactData = {
        fullName,
        workEmail,
        organization,
        country,
        measurementGoal,
      };

      const contactForm = await contactFormService.createContactForm(
        contactData
      );

      const isoCode = req.lang || "fr";

      return res.status(201).json({
        success: true,
        message:
          isoCode === "fr"
            ? "Formulaire de contact créé avec succès"
            : "Contact form created successfully",
        data: contactForm,
      });
    } catch (error) {
      logger.error("Error in createContactForm controller:", error.message);

      const isoCode = req.lang || "fr";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Get all contact forms with optional filtering and pagination
   * @route GET /contact-form
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Contact forms list
   */
  async getAllContactForms(req, res) {
    try {
      const {
        status,
        isProcessed,
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = req.query;

      // Build filter
      const filter = {};
      if (status) filter.status = status;
      if (isProcessed !== undefined) filter.isProcessed = isProcessed === "true";

      // Build options
      const options = {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        sortBy,
        sortOrder,
      };

      const result = await contactFormService.getAllContactForms(
        filter,
        options
      );

      const isoCode = req.lang || "fr";

      return res.status(200).json({
        success: true,
        message:
          isoCode === "fr"
            ? "Formulaires de contact récupérés avec succès"
            : "Contact forms retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      logger.error("Error in getAllContactForms controller:", error.message);

      const isoCode = req.lang || "fr";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Get contact form by ID
   * @route GET /contact-form/:id
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Contact form
   */
  async getContactFormById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETER",
          message: "Contact form ID is required",
        });
      }

      const contactForm = await contactFormService.getContactFormById(id);

      const isoCode = req.lang || "fr";

      return res.status(200).json({
        success: true,
        message:
          isoCode === "fr"
            ? "Formulaire de contact récupéré avec succès"
            : "Contact form retrieved successfully",
        data: contactForm,
      });
    } catch (error) {
      logger.error(
        `Error in getContactFormById controller: ${error.message}`
      );

      const isoCode = req.lang || "fr";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Update contact form
   * @route PATCH /contact-form/:id
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Updated contact form
   */
  async updateContactForm(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETER",
          message: "Contact form ID is required",
        });
      }

      const contactForm = await contactFormService.updateContactForm(
        id,
        updateData
      );

      const isoCode = req.lang || "fr";

      return res.status(200).json({
        success: true,
        message:
          isoCode === "fr"
            ? "Formulaire de contact mis à jour avec succès"
            : "Contact form updated successfully",
        data: contactForm,
      });
    } catch (error) {
      logger.error(`Error in updateContactForm controller: ${error.message}`);

      const isoCode = req.lang || "fr";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }

  /**
   * Get contact form statistics
   * @route GET /contact-form/stats/summary
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<Object>} Statistics
   */
  async getStatistics(req, res) {
    try {
      const stats = await contactFormService.getStatistics();

      const isoCode = req.lang || "fr";

      return res.status(200).json({
        success: true,
        message:
          isoCode === "fr"
            ? "Statistiques récupérées avec succès"
            : "Statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      logger.error(`Error in getStatistics controller: ${error.message}`);

      const isoCode = req.lang || "fr";

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.messages[isoCode] || error.messages["en"],
        });
      }

      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message:
          internalError.messages[isoCode] || internalError.messages["en"],
      });
    }
  }
}

module.exports = new ContactFormController();
