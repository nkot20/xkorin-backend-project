  /**
   * Get list of validation conditions by field type
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getConditionsByFieldType(req, res) {
    try {
      const { fieldType } = req.params;

      // Get conditions definition from the shared method
      const conditionsByType = this._getConditionsDefinition();

      // Validate field type
      if (!fieldType) {
        return res.status(400).json({
          status: false,
          message: "Field type is required",
        });
      }

      // Check if field type exists
      const upperFieldType = fieldType.toUpperCase();
      if (!conditionsByType[upperFieldType]) {
        return res.status(404).json({
          status: false,
          message: `No conditions available for field type: ${fieldType}`,
          availableTypes: Object.keys(conditionsByType),
        });
      }

      return res.status(200).json({
        status: true,
        message: `Conditions retrieved successfully for field type: ${fieldType}`,
        data: {
          fieldType: upperFieldType,
          conditions: conditionsByType[upperFieldType],
          totalConditions: conditionsByType[upperFieldType].length,
        },
      });
    } catch (error) {
      logger.error(`Error getting conditions by field type: ${error.message}`);

      return res.status(500).json({
        status: false,
        message: "An error occurred while retrieving conditions",
        error: error.message,
      });
    }
  }

  /**
   * Get the conditions definition for all field types
   * @returns {Object} Object containing conditions for each field type
   */
  _getConditionsDefinition() {
    return {
      TEXT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum length",
          description: "Minimum number of characters",
          hasValue: true,
          hasValues: false,
          example: "5",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum length",
          description: "Maximum number of characters",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
        {
          type: "REGEX",
          name: "Regular expression",
          description: "Field must match a pattern",
          hasValue: true,
          hasValues: false,
          example: "^[A-Za-z]+$",
        },
      ],
      NUMBER: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_VALUE",
          name: "Minimum value",
          description: "Minimum numeric value",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "MAX_VALUE",
          name: "Maximum value",
          description: "Maximum numeric value",
          hasValue: true,
          hasValues: false,
          example: "1000",
        },
        {
          type: "BETWEEN",
          name: "Between two values",
          description: "The value must be between two numbers",
          hasValue: false,
          hasValues: true,
          example: "[10, 100]",
        },
        {
          type: "EQUALS",
          name: "Equals",
          description: "The value must be exactly equal",
          hasValue: true,
          hasValues: false,
          example: "18",
        },
        {
          type: "GREATER_THAN",
          name: "Greater than",
          description: "The value must be greater than",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "LESS_THAN",
          name: "Less than",
          description: "The value must be less than",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
      ],
      DATE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_DATE",
          name: "Minimum date",
          description: "Earliest allowed date",
          hasValue: true,
          hasValues: false,
          example: "2023-01-01",
        },
        {
          type: "MAX_DATE",
          name: "Maximum date",
          description: "Latest allowed date",
          hasValue: true,
          hasValues: false,
          example: "2025-12-31",
        },
        {
          type: "BETWEEN",
          name: "Between two dates",
          description: "The date must be between two dates",
          hasValue: false,
          hasValues: true,
          example: "['2023-01-01', '2025-12-31']",
        },
      ],
      BOOLEAN: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "EQUALS",
          name: "Must be true",
          description: "The value must be true",
          hasValue: true,
          hasValues: false,
          example: "true",
        },
        {
          type: "NOT_EQUALS",
          name: "Must be false",
          description: "The value must be false",
          hasValue: true,
          hasValues: false,
          example: "false",
        },
      ],
      SELECT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "IN_LIST",
          name: "Must be in list",
          description: "The value must be one of the allowed options",
          hasValue: false,
          hasValues: true,
          example: "['option1', 'option2', 'option3']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Must not be in list",
          description: "The value must not be one of the forbidden options",
          hasValue: false,
          hasValues: true,
          example: "['forbidden1', 'forbidden2']",
        },
      ],
      MULTI_SELECT: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "At least one option must be selected",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "IN_LIST",
          name: "Values must be in list",
          description: "All selected values must be from allowed options",
          hasValue: false,
          hasValues: true,
          example: "['option1', 'option2', 'option3']",
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum selections",
          description: "Minimum number of options that must be selected",
          hasValue: true,
          hasValues: false,
          example: "2",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum selections",
          description: "Maximum number of options that can be selected",
          hasValue: true,
          hasValues: false,
          example: "5",
        },
      ],
      RANGE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "MIN_VALUE",
          name: "Minimum value",
          description: "Minimum value for the range",
          hasValue: true,
          hasValues: false,
          example: "0",
        },
        {
          type: "MAX_VALUE",
          name: "Maximum value",
          description: "Maximum value for the range",
          hasValue: true,
          hasValues: false,
          example: "100",
        },
        {
          type: "BETWEEN",
          name: "Range must be within bounds",
          description: "The entire range must be within specified bounds",
          hasValue: false,
          hasValues: true,
          example: "[0, 100]",
        },
      ],
      EMAIL: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "Email format validation",
          description: "Email must be in valid format",
          hasValue: true,
          hasValues: false,
          example: "^[^@]+@[^@]+\\.[^@]+$",
        },
        {
          type: "IN_LIST",
          name: "Allowed domains",
          description: "Email domain must be from allowed list",
          hasValue: false,
          hasValues: true,
          example: "['company.com', 'organization.org']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Blocked domains",
          description: "Email domain must not be from blocked list",
          hasValue: false,
          hasValues: true,
          example: "['spam.com', 'blocked.net']",
        },
      ],
      PHONE: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "Phone format validation",
          description: "Phone number must match the specified format",
          hasValue: true,
          hasValues: false,
          example: "^\\+?[1-9]\\d{1,14}$",
        },
        {
          type: "MIN_LENGTH",
          name: "Minimum length",
          description: "Minimum number of digits",
          hasValue: true,
          hasValues: false,
          example: "10",
        },
        {
          type: "MAX_LENGTH",
          name: "Maximum length",
          description: "Maximum number of digits",
          hasValue: true,
          hasValues: false,
          example: "15",
        },
      ],
      URL: [
        {
          type: "REQUIRED",
          name: "Required",
          description: "Field is required",
          hasValue: false,
          hasValues: false,
          example: null,
        },
        {
          type: "REGEX",
          name: "URL format validation",
          description: "URL must be in valid format",
          hasValue: true,
          hasValues: false,
          example: "^https?:\\/\\/.+",
        },
        {
          type: "IN_LIST",
          name: "Allowed protocols",
          description: "URL protocol must be from allowed list",
          hasValue: false,
          hasValues: true,
          example: "['https', 'http']",
        },
        {
          type: "NOT_IN_LIST",
          name: "Blocked domains",
          description: "URL domain must not be from blocked list",
          hasValue: false,
          hasValues: true,
          example: "['malicious.com', 'blocked.net']",
        },
      ],
    };
  }

  /**
   * Get all available field types and their conditions
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllFieldTypesAndConditions(req, res) {
    try {
      // Get all field types from StandardField model
      const StandardField = require("../models/StandardField");
      const fieldTypesFromSchema = StandardField.schema.path("type").enumValues;

      // Get conditions definition
      const conditionsByType = this._getConditionsDefinition();

      // Build response with only the field types that exist in the schema
      const filteredConditions = {};
      fieldTypesFromSchema.forEach(fieldType => {
        filteredConditions[fieldType] = conditionsByType[fieldType] || [];
      });

      return res.status(200).json({
        status: true,
        message: "All field types and conditions retrieved successfully",
        data: {
          fieldTypes: fieldTypesFromSchema,
          conditionsByType: filteredConditions,
          totalFieldTypes: fieldTypesFromSchema.length,
        },
      });
    } catch (error) {
      logger.error(
        `Error getting all field types and conditions: ${error.message}`
      );

      return res.status(500).json({
        status: false,
        message:
          "An error occurred while retrieving all field types and conditions",
        error: error.message,
      });
    }
  }