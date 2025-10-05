const StandardFieldRepository = require("../repositories/StandardFieldRepository");
const logger = require("../logger");
const {
  StandardFieldMissingNameError,
  StandardFieldMissingDescriptionError,
  StandardFieldMissingTypeError,
  StandardFieldInvalidTypeError,
  StandardFieldAlreadyExistsError,
} = require("../exceptions/standardField");
const { validateStandardFieldName } = require("../utils/fieldValidator");

/**
 * Controller for standard fields management
 */
class StandardFieldController {
  /**
   * Create a new standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with created standard field
   */
  async create(req, res) {
    try {
      logger.info("Creating a new standard field");

      // Validation of required fields
      if (!req.body.name) {
        throw new StandardFieldMissingNameError();
      }

      if (!req.body.description || req.body.description.trim() === "") {
        throw new StandardFieldMissingDescriptionError();
      }

      if (!req.body.type) {
        throw new StandardFieldMissingTypeError();
      }

      // Validation of the type
      const validTypes = [
        "TEXT",
        "NUMBER",
        "DATE",
        "BOOLEAN",
        "SELECT",
        "MULTI_SELECT",
        "RANGE",
        "EMAIL",
        "PHONE",
        "URL",
      ];

      if (!validTypes.includes(req.body.type)) {
        throw new StandardFieldInvalidTypeError();
      }

      // Validate that the field name corresponds to available user/usager fields
      const fieldValidation = validateStandardFieldName(req.body.name);
      if (!fieldValidation.isValid) {
        logger.warn(`Invalid StandardField name attempted: ${req.body.name}`, {
          suggestions: fieldValidation.suggestions,
        });

        return res.status(400).json({
          success: false,
          code: "INVALID_FIELD_NAME",
          message: `Field name '${req.body.name}' does not correspond to any available fields in the User or Usager models`,
          suggestions: fieldValidation.suggestions,
          availableFields: `Consult the documentation to see all available fields`,
        });
      }

      // Check if a field with the same name already exists
      const existingField = await StandardFieldRepository.findByName(
        req.body.name
      );
      if (existingField) {
        throw new StandardFieldAlreadyExistsError();
      }

      const standardField = await StandardFieldRepository.create(req.body);

      logger.info(`Standard field created successfully: ${standardField._id}`, {
        fieldName: standardField.name,
        fieldType: standardField.type,
      });

      return res.status(201).json({
        success: true,
        message: "Standard field created successfully",
        data: standardField,
      });
    } catch (error) {
      logger.error(`Error creating standard field: ${error.message}`);

      // If the error is a CustomError, use its status code and message
      if (error.code) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(),
        });
      }

      // Otherwise, return 500
      return res.status(500).json({
        success: false,
        code: "SERVER_ERROR",
        message: "Error creating standard field",
      });
    }
  }

  /**
   * Get all standard fields
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with list of standard fields
   */
  async getAll(req, res) {
    try {
      logger.info("Retrieving all standard fields");

      const standardFields = await StandardFieldRepository.findAll();

      return res.status(200).json({
        success: true,
        message: "Standard fields retrieved successfully",
        data: standardFields,
      });
    } catch (error) {
      logger.error(`Error retrieving standard fields: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error retrieving standard fields",
        error: "SERVER_ERROR",
      });
    }
  }

  /**
   * Get a standard field by ID
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with the standard field
   */
  async getById(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Retrieving standard field with ID: ${id}`);

      const standardField = await StandardFieldRepository.findById(id);

      if (!standardField) {
        return res.status(404).json({
          success: false,
          message: "Standard field not found",
          error: "STANDARD_FIELD_NOT_FOUND",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Standard field retrieved successfully",
        data: standardField,
      });
    } catch (error) {
      logger.error(`Error retrieving standard field: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error retrieving standard field",
        error: "SERVER_ERROR",
      });
    }
  }

  /**
   * Update a standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with the updated standard field
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Updating standard field with ID: ${id}`);

      // Check if the field exists
      const existingField = await StandardFieldRepository.findById(id);
      if (!existingField) {
        return res.status(404).json({
          success: false,
          message: "Standard field not found",
          error: "STANDARD_FIELD_NOT_FOUND",
        });
      }

      // Check if the new name is not already taken by another field
      if (req.body.name && req.body.name !== existingField.name) {
        const nameExists = await StandardFieldRepository.findByName(
          req.body.name
        );
        if (nameExists && nameExists._id.toString() !== id) {
          throw new CustomError("STANDARD_FIELD_NAME_ALREADY_EXISTS", 400, {
            en: `Standard field with name '${req.body.name}' already exists`,
            fr: `Un champ standard avec le nom '${req.body.name}' existe déjà`,
          });
        }
      }

      const updatedField = await StandardFieldRepository.update(id, req.body);

      logger.info(`Standard field updated successfully: ${id}`);
      return res.status(200).json({
        success: true,
        message: "Standard field updated successfully",
        data: updatedField,
      });
    } catch (error) {
      logger.error(`Error updating standard field: ${error.message}`);
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message,
        error: error.code || "SERVER_ERROR",
      });
    }
  }

  /**
   * Delete a standard field
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Confirmation response
   */
  async delete(req, res) {
    try {
      const { id } = req.params;
      logger.info(`Deleting standard field with ID: ${id}`);

      // Check if the field exists
      const existingField = await StandardFieldRepository.findById(id);
      if (!existingField) {
        return res.status(404).json({
          success: false,
          message: "Standard field not found",
          error: "STANDARD_FIELD_NOT_FOUND",
        });
      }

      // Check if the field is used in eligibility criteria
      // This check would require access to the eligibility criteria repository
      // Implementation to be completed if necessary

      await StandardFieldRepository.delete(id);

      logger.info(`Standard field deleted successfully: ${id}`);
      return res.status(200).json({
        success: true,
        message: "Standard field deleted successfully",
      });
    } catch (error) {
      logger.error(`Error deleting standard field: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error deleting standard field",
        error: "SERVER_ERROR",
      });
    }
  }

  /**
   * Validate all existing standard fields against available user/usager fields
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Validation results
   */
  async validateAllFields(req, res) {
    try {
      logger.info("Validating all existing standard fields");

      const { validateAllStandardFields } = require("../utils/fieldValidator");
      const validationResults = await validateAllStandardFields();

      logger.info("Standard fields validation completed", {
        total: validationResults.totalFields,
        valid: validationResults.summary.valid,
        invalid: validationResults.summary.invalid,
      });

      return res.status(200).json({
        success: true,
        message: "Validation des StandardField terminée",
        data: validationResults,
      });
    } catch (error) {
      logger.error(`Error validating standard fields: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Erreur lors de la validation des StandardField",
        error: error.message,
      });
    }
  }

  /**
   * Get available field names from User and Usager models
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Available field names
   */
  async getAvailableFields(req, res) {
    try {
      const { getAvailableFieldNames } = require("../utils/fieldValidator");
      const availableFields = getAvailableFieldNames();

      return res.status(200).json({
        success: true,
        message: "Fields available for StandardField",
        data: {
          fields: availableFields,
          count: availableFields.length,
        },
      });
    } catch (error) {
      logger.error(`Error getting available fields: ${error.message}`);
      return res.status(500).json({
        success: false,
        message: "Error retrieving available fields",
        error: error.message,
      });
    }
  }

  /**
   * Create multiple standard fields at once
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with created standard fields
   */
  async createBulk(req, res) {
    try {
      logger.info("Creating multiple standard fields", {
        count: req.body.fields?.length,
      });

      const { fields } = req.body;

      if (!fields || !Array.isArray(fields) || fields.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Fields array is required and must not be empty",
          error: "MISSING_FIELDS_ARRAY",
        });
      }

      const createdFields = [];
      const errors = [];

      // Create each field individually to handle individual errors
      for (let i = 0; i < fields.length; i++) {
        try {
          const fieldData = fields[i];

          // Validate required fields
          if (!fieldData.name) {
            errors.push({ index: i, error: "Field name is required" });
            continue;
          }

          if (!fieldData.description) {
            errors.push({ index: i, error: "Field description is required" });
            continue;
          }

          if (!fieldData.type) {
            errors.push({ index: i, error: "Field type is required" });
            continue;
          }

          // Check if field already exists
          const existingField = await StandardFieldRepository.findByName(
            fieldData.name
          );
          if (existingField) {
            errors.push({
              index: i,
              error: `Field with name '${fieldData.name}' already exists`,
            });
            continue;
          }

          // Create the field
          const createdField = await StandardFieldRepository.create(fieldData);
          createdFields.push(createdField);
        } catch (fieldError) {
          logger.error(`Error creating field at index ${i}:`, fieldError);
          errors.push({ index: i, error: fieldError.message });
        }
      }

      // Return results
      const response = {
        success: errors.length === 0,
        message:
          errors.length === 0
            ? "All standard fields created successfully"
            : `${createdFields.length} fields created, ${errors.length} failed`,
        data: {
          created: createdFields,
          errors: errors,
          totalRequested: fields.length,
          totalCreated: createdFields.length,
          totalErrors: errors.length,
        },
      };

      const statusCode =
        errors.length === 0 ? 201 : createdFields.length > 0 ? 207 : 400;
      res.status(statusCode).json(response);
    } catch (error) {
      logger.error("Error in bulk create standard fields:", error);

      res.status(500).json({
        success: false,
        message: "Internal server error while creating standard fields",
        error: "INTERNAL_SERVER_ERROR",
      });
    }
  }

  /**
   * Get standard fields by category
   * @param {Object} req - Express Request
   * @param {Object} res - Express Response
   * @returns {Object} Response with standard fields
   */
  async getByCategory(req, res) {
    try {
      const { category } = req.params;
      logger.info(`Getting standard fields by category: ${category}`);

      // Validate category
      const validCategories = [
        "applicant",
        "project",
        "organization",
        "general",
      ];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Must be one of: ${validCategories.join(
            ", "
          )}`,
          error: "INVALID_CATEGORY",
        });
      }

      const standardFields = await StandardFieldRepository.findByCategory(
        category
      );

      res.status(200).json({
        success: true,
        message: `Standard fields for category '${category}' retrieved successfully`,
        data: standardFields,
        total: standardFields.length,
        category: category,
      });
    } catch (error) {
      logger.error("Error getting standard fields by category:", error);

      res.status(500).json({
        success: false,
        message:
          "Internal server error while getting standard fields by category",
        error: "INTERNAL_SERVER_ERROR",
      });
    }
  }
}

module.exports = new StandardFieldController();
