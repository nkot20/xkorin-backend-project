const StandardField = require("../models/StandardField");
const logger = require("../logger");

/**
 * Repository for managing standard fields
 * Used in program eligibility criteria
 */
class StandardFieldRepository {
  /**
   * Retrieves a standard field by its ID
   * @param {string} id - Standard field ID
   * @returns {Promise<Object>} The found standard field
   */
  async findById(id) {
    try {
      return await StandardField.findById(id).lean();
    } catch (error) {
      logger.error(
        `Error while searching standard field by ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Retrieves a standard field by its name
   * @param {string} name - Standard field name
   * @returns {Promise<Object>} The found standard field
   */
  async findByName(name) {
    try {
      return await StandardField.findOne({ name }).lean();
    } catch (error) {
      logger.error(
        `Error while searching standard field by name: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Retrieves all standard fields
   * @returns {Promise<Array>} List of all standard fields
   */
  async findAll() {
    try {
      return await StandardField.find().lean();
    } catch (error) {
      logger.error(
        `Error while retrieving all standard fields: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Creates a new standard field
   * @param {Object} standardFieldData - Standard field data
   * @returns {Promise<Object>} The created standard field
   */
  async create(standardFieldData) {
    try {
      return await StandardField.create(standardFieldData);
    } catch (error) {
      logger.error(`Error while creating standard field: ${error.message}`);
      throw error;
    }
  }

  /**
   * Updates an existing standard field
   * @param {string} id - Standard field ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} The updated standard field
   */
  async update(id, updateData) {
    try {
      return await StandardField.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      }).lean();
    } catch (error) {
      logger.error(`Error while updating standard field: ${error.message}`);
      throw error;
    }
  }

  /**
   * Deletes a standard field by its ID
   * @param {string} id - Standard field ID
   * @returns {Promise<Object>} Deletion result
   */
  async delete(id) {
    try {
      return await StandardField.findByIdAndDelete(id);
    } catch (error) {
      logger.error(`Error while deleting standard field: ${error.message}`);
      throw error;
    }
  }

  /**
   * Searches standard fields based on criteria
   * @param {Object} criteria - Search criteria
   * @returns {Promise<Array>} List of matching standard fields
   */
  async findByCriteria(criteria) {
    try {
      return await StandardField.find(criteria).lean();
    } catch (error) {
      logger.error(
        `Error while searching standard fields by criteria: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Finds standard fields by category
   * @param {string} category - Category to search for
   * @returns {Promise<Array>} List of standard fields in the category
   */
  async findByCategory(category) {
    try {
      logger.info(`Finding standard fields by category: ${category}`);
      return await StandardField.find({
        category: category,
        isActive: { $ne: false },
      })
        .sort({ name: 1 })
        .lean();
    } catch (error) {
      logger.error(
        `Error while finding standard fields by category: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new StandardFieldRepository();
