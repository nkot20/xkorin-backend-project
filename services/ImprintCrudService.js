const imprintCrudRepository = require("../repositories/ImprintCrudRepository");
const logger = require("../logger");
const Joi = require("joi");
const {
  ImprintNotFoundError,
  ImprintValidationError,
  ImprintNameExistsError,
  ImprintInvalidIdError,
  ImprintCreationError,
  ImprintUpdateError,
  ImprintDeleteError,
  ImprintInUseError,
} = require("../exceptions/imprints");

class ImprintCrudService {
  /**
   * Validation schema for imprint creation
   */
  createSchema = Joi.object({
    name: Joi.string().required().trim().min(1).max(255),
    color: Joi.string()
      .required()
      .trim()
      .pattern(/^#[0-9A-Fa-f]{6}$/),
    number: Joi.number().optional(),
    preambule: Joi.string().optional().trim().max(1000),
    isAddedForAnInstitution: Joi.boolean().required(),
    institutionId: Joi.string().when("isAddedForAnInstitution", {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
  });

  /**
   * Validation schema for imprint update
   */
  updateSchema = Joi.object({
    name: Joi.string().optional().trim().min(1).max(255),
    color: Joi.string()
      .optional()
      .trim()
      .pattern(/^#[0-9A-Fa-f]{6}$/),
    number: Joi.number().optional(),
    preambule: Joi.string().optional().trim().max(1000),
    isAddedForAnInstitution: Joi.boolean().optional(),
    institutionId: Joi.string().optional(),
  });

  /**
   * Create a new imprint
   * @param {Object} data - The imprint data
   * @returns {Promise<Object>} The created imprint
   */
  async createImprint(data) {
    try {
      // Data validation
      const { error, value } = this.createSchema.validate(data);
      if (error) {
        throw new ImprintValidationError();
      }

      // Check if name already exists
      const existingImprints = await imprintCrudRepository.findAll();
      const nameExists = existingImprints.some(
        (imprint) => imprint.name.toLowerCase() === value.name.toLowerCase()
      );

      if (nameExists) {
        throw new ImprintNameExistsError();
      }

      // Generate automatic number if not provided
      if (!value.number) {
        const maxNumber = existingImprints.reduce((max, imprint) => {
          return Math.max(max, imprint.number || 0);
        }, 0);
        value.number = maxNumber + 1;
      }

      const imprint = await imprintCrudRepository.create(value);
      logger.info(`Imprint created successfully: ${imprint._id}`, {
        imprintId: imprint._id,
      });

      return imprint;
    } catch (error) {
      logger.error("Error in createImprint:", error);
      if (
        error instanceof ImprintValidationError ||
        error instanceof ImprintNameExistsError
      ) {
        throw error;
      }
      throw new ImprintCreationError();
    }
  }

  /**
   * Get all imprints
   * @param {Object} options - Retrieval options (pagination, etc.)
   * @returns {Promise<Object>} List of imprints
   */
  async getAllImprints(options = {}) {
    try {
      const { page, limit } = options;

      if (page && limit) {
        return await imprintCrudRepository.findWithPagination(
          parseInt(page),
          parseInt(limit)
        );
      }

      const imprints = await imprintCrudRepository.findAll();
      return { imprints };
    } catch (error) {
      logger.error("Error in getAllImprints:", error);
      throw error;
    }
  }

  /**
   * Get an imprint by its ID
   * @param {string} id - The imprint ID
   * @returns {Promise<Object>} The found imprint
   */
  async getImprintById(id) {
    try {
      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        throw new ImprintInvalidIdError();
      }

      const imprint = await imprintCrudRepository.findById(id);
      return imprint;
    } catch (error) {
      logger.error("Error in getImprintById:", error);
      if (
        error instanceof ImprintInvalidIdError ||
        error instanceof ImprintNotFoundError
      ) {
        throw error;
      }
      throw error;
    }
  }

  /**
   * Update an imprint
   * @param {string} id - The imprint ID
   * @param {Object} data - The new data
   * @returns {Promise<Object>} The updated imprint
   */
  async updateImprint(id, data) {
    try {
      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        throw new ImprintInvalidIdError();
      }

      // Data validation
      const { error, value } = this.updateSchema.validate(data);
      if (error) {
        throw new ImprintValidationError();
      }

      // Check if imprint exists
      await this.getImprintById(id);

      // Check name uniqueness if modified
      if (value.name) {
        const existingImprints = await imprintCrudRepository.findAll();
        const nameExists = existingImprints.some(
          (imprint) =>
            imprint._id.toString() !== id &&
            imprint.name.toLowerCase() === value.name.toLowerCase()
        );

        if (nameExists) {
          throw new ImprintNameExistsError();
        }
      }

      const updatedImprint = await imprintCrudRepository.update(id, value);
      logger.info(`Imprint updated successfully: ${id}`, { imprintId: id });

      return updatedImprint;
    } catch (error) {
      logger.error("Error in updateImprint:", error);
      if (
        error instanceof ImprintInvalidIdError ||
        error instanceof ImprintValidationError ||
        error instanceof ImprintNameExistsError ||
        error instanceof ImprintNotFoundError
      ) {
        throw error;
      }
      throw new ImprintUpdateError();
    }
  }

  /**
   * Delete an imprint
   * @param {string} id - The imprint ID
   * @returns {Promise<Object>} The deleted imprint
   */
  async deleteImprint(id) {
    try {
      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        throw new ImprintInvalidIdError();
      }

      // Check if imprint exists
      await this.getImprintById(id);

      // TODO: Add business validations before deletion
      // For example, check if no exam is using this imprint
      // If the imprint is in use, throw an ImprintInUseError

      const deletedImprint = await imprintCrudRepository.delete(id);
      logger.info(`Imprint deleted successfully: ${id}`, { imprintId: id });

      return deletedImprint;
    } catch (error) {
      logger.error("Error in deleteImprint:", error);
      if (
        error instanceof ImprintInvalidIdError ||
        error instanceof ImprintNotFoundError ||
        error instanceof ImprintInUseError
      ) {
        throw error;
      }
      throw new ImprintDeleteError();
    }
  }

  /**
   * Check if an imprint exists
   * @param {string} id - The imprint ID
   * @returns {Promise<boolean>} True if the imprint exists
   */
  async imprintExists(id) {
    try {
      if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
        return false;
      }

      return await imprintCrudRepository.exists(id);
    } catch (error) {
      logger.error("Error in imprintExists:", error);
      return false;
    }
  }
}

module.exports = new ImprintCrudService();
