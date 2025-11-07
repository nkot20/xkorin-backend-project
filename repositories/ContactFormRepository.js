const ContactForm = require("../models/ContactForm");
const logger = require("../logger");

/**
 * Repository for ContactForm related operations
 */
class ContactFormRepository {
  /**
   * Create a new contact form submission
   * @param {Object} contactData - Contact form data
   * @returns {Promise<Object>} Created contact form
   */
  async create(contactData) {
    try {
      const contactForm = new ContactForm(contactData);
      return await contactForm.save();
    } catch (error) {
      logger.error("Error creating contact form:", error);
      throw error;
    }
  }

  /**
   * Find all contact forms with optional filtering and pagination
   * @param {Object} filter - Filter criteria
   * @param {Object} options - Pagination and sorting options
   * @returns {Promise<Object>} Contact forms with pagination info
   */
  async findAll(filter = {}, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = options;

      const skip = (page - 1) * limit;
      const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

      const [contactForms, total] = await Promise.all([
        ContactForm.find(filter).sort(sort).skip(skip).limit(limit),
        ContactForm.countDocuments(filter),
      ]);

      return {
        data: contactForms,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error("Error fetching contact forms:", error);
      throw error;
    }
  }

  /**
   * Find contact form by ID
   * @param {string} id - Contact form ID
   * @returns {Promise<Object>} Contact form
   */
  async findById(id) {
    try {
      return await ContactForm.findById(id);
    } catch (error) {
      logger.error(`Error fetching contact form with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Find contact form by email
   * @param {string} email - Work email
   * @returns {Promise<Object>} Contact form
   */
  async findByEmail(email) {
    try {
      return await ContactForm.findOne({ workEmail: email.toLowerCase() });
    } catch (error) {
      logger.error(`Error fetching contact form with email ${email}:`, error);
      throw error;
    }
  }

  /**
   * Update contact form by ID
   * @param {string} id - Contact form ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated contact form
   */
  async updateById(id, updateData) {
    try {
      return await ContactForm.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
    } catch (error) {
      logger.error(`Error updating contact form with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Delete contact form by ID
   * @param {string} id - Contact form ID
   * @returns {Promise<Object>} Deleted contact form
   */
  async deleteById(id) {
    try {
      return await ContactForm.findByIdAndDelete(id);
    } catch (error) {
      logger.error(`Error deleting contact form with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Count contact forms by status
   * @returns {Promise<Array>} Count by status
   */
  async countByStatus() {
    try {
      return await ContactForm.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
        {
          $sort: { count: -1 },
        },
      ]);
    } catch (error) {
      logger.error("Error counting contact forms by status:", error);
      throw error;
    }
  }
}

module.exports = new ContactFormRepository();
