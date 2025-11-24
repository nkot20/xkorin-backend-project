const contactFormRepository = require("../repositories/ContactFormRepository");
const logger = require("../logger");
const ContactFormCreationFailedError = require("../exceptions/contactForm/ContactFormCreationFailedError");
const ContactFormNotFoundError = require("../exceptions/contactForm/ContactFormNotFoundError");
const ContactFormInvalidDataError = require("../exceptions/contactForm/ContactFormInvalidDataError");
const ContactFormFetchFailedError = require("../exceptions/contactForm/ContactFormFetchFailedError");
const ContactFormUpdateFailedError = require("../exceptions/contactForm/ContactFormUpdateFailedError");

/**
 * Service for contact form related operations
 */
class ContactFormService {
  /**
   * Create a new contact form submission
   * @param {Object} contactData - Contact form data
   * @returns {Promise<Object>} Created contact form
   * @throws {ContactFormInvalidDataError} If the data is invalid
   * @throws {ContactFormCreationFailedError} If creation fails
   */
  async createContactForm(contactData) {
    try {
      // Validate required fields
      const requiredFields = [
        "fullName",
        "workEmail",
        "organization",
        "country",
        "measurementGoal",
      ];

      for (const field of requiredFields) {
        if (!contactData[field] || contactData[field].trim() === "") {
          throw new ContactFormInvalidDataError();
        }
      }

      // Create the contact form
      const contactForm = await contactFormRepository.create(contactData);

      logger.info(`Contact form created successfully: ${contactForm._id}`);

      return contactForm;
    } catch (error) {
      logger.error("Error in ContactFormService.createContactForm:", error);

      if (error instanceof ContactFormInvalidDataError) {
        throw error;
      }

      // Handle validation errors from Mongoose
      if (error.name === "ValidationError") {
        throw new ContactFormInvalidDataError();
      }

      throw new ContactFormCreationFailedError();
    }
  }

  /**
   * Get all contact forms with optional filtering and pagination
   * @param {Object} filter - Filter criteria
   * @param {Object} options - Pagination and sorting options
   * @returns {Promise<Object>} Contact forms with pagination
   * @throws {ContactFormFetchFailedError} If fetching fails
   */
  async getAllContactForms(filter = {}, options = {}) {
    try {
      const result = await contactFormRepository.findAll(filter, options);
      return result;
    } catch (error) {
      logger.error("Error in ContactFormService.getAllContactForms:", error);
      throw new ContactFormFetchFailedError();
    }
  }

  /**
   * Get contact form by ID
   * @param {string} id - Contact form ID
   * @returns {Promise<Object>} Contact form
   * @throws {ContactFormNotFoundError} If contact form is not found
   * @throws {ContactFormFetchFailedError} If fetching fails
   */
  async getContactFormById(id) {
    try {
      const contactForm = await contactFormRepository.findById(id);

      if (!contactForm) {
        throw new ContactFormNotFoundError();
      }

      return contactForm;
    } catch (error) {
      logger.error(
        `Error in ContactFormService.getContactFormById(${id}):`,
        error
      );

      if (error instanceof ContactFormNotFoundError) {
        throw error;
      }

      throw new ContactFormFetchFailedError();
    }
  }

  /**
   * Update contact form status and notes
   * @param {string} id - Contact form ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated contact form
   * @throws {ContactFormNotFoundError} If contact form is not found
   * @throws {ContactFormUpdateFailedError} If update fails
   */
  async updateContactForm(id, updateData) {
    try {
      // Only allow updating certain fields
      const allowedFields = ["status", "isProcessed", "notes"];
      const filteredData = {};

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          filteredData[field] = updateData[field];
        }
      }

      const contactForm = await contactFormRepository.updateById(
        id,
        filteredData
      );

      if (!contactForm) {
        throw new ContactFormNotFoundError();
      }

      logger.info(`Contact form updated successfully: ${id}`);

      return contactForm;
    } catch (error) {
      logger.error(
        `Error in ContactFormService.updateContactForm(${id}):`,
        error
      );

      if (error instanceof ContactFormNotFoundError) {
        throw error;
      }

      throw new ContactFormUpdateFailedError();
    }
  }

  /**
   * Get contact form statistics
   * @returns {Promise<Object>} Statistics
   * @throws {ContactFormFetchFailedError} If fetching fails
   */
  async getStatistics() {
    try {
      const statusCounts = await contactFormRepository.countByStatus();

      const total = statusCounts.reduce((sum, item) => sum + item.count, 0);

      return {
        total,
        byStatus: statusCounts,
      };
    } catch (error) {
      logger.error("Error in ContactFormService.getStatistics:", error);
      throw new ContactFormFetchFailedError();
    }
  }
}

module.exports = new ContactFormService();
