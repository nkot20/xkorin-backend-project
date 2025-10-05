const logger = require("../logger");

/**
 * Fields types that don't need criteria/conditions
 */
const FIELD_TYPES_WITHOUT_CRITERIA = ["TEXT", "URL", "EMAIL", "PHONE"];

/**
 * Conditions available according to the field type
 */
const FIELD_CONDITIONS = {
  NUMBER: [
    "EQUALS",
    "GREATER_THAN",
    "LESS_THAN",
    "GREATER_OR_EQUAL",
    "LESS_OR_EQUAL",
    "BETWEEN",
  ],
  DATE: ["EQUALS", "BEFORE", "AFTER", "BETWEEN"],
  BOOLEAN: ["EQUALS"],
  SELECT: ["EQUALS", "IN", "NOT_IN"],
  MULTI_SELECT: ["CONTAINS", "CONTAINS_ALL", "CONTAINS_ANY"],
  RANGE: ["BETWEEN", "GREATER_THAN", "LESS_THAN"],
  TEXT: [], // No required conditions
  EMAIL: [], // No required conditions
  PHONE: [], // No required conditions
  URL: [], // No required conditions
};

/**
 * Checks if a field type requires criteria
 * @param {string} fieldType - Type du champ
 * @returns {boolean} True if criteria are required
 */
function requiresCriteria(fieldType) {
  return !FIELD_TYPES_WITHOUT_CRITERIA.includes(fieldType?.toUpperCase());
}

/**
 * Gets the available conditions for a field type
 * @param {string} fieldType - Type du champ
 * @returns {Array} List of available conditions
 */
function getAvailableConditions(fieldType) {
  const upperFieldType = fieldType?.toUpperCase();
  return FIELD_CONDITIONS[upperFieldType] || [];
}

/**
 * Validates a criterion according to the field type
 * @param {Object} criterion - Criterion to validate
 * @param {Object} standardField - Standard field associated
 * @returns {Object} Result of the validation
 */
function validateCriterion(criterion, standardField) {
  try {
    const fieldType = standardField.type?.toUpperCase();

    // If the field type doesn't need criteria, the validation passes
    if (!requiresCriteria(fieldType)) {
      return {
        isValid: true,
        message: `Field type ${fieldType} does not require criteria`,
        isOptional: true,
      };
    }

    // Check that the required fields are present
    if (!criterion.condition) {
      return {
        isValid: false,
        error: `Condition is required for field type ${fieldType}`,
        errorCode: "CONDITION_REQUIRED",
      };
    }

    if (criterion.value === undefined || criterion.value === null) {
      return {
        isValid: false,
        error: `Value is required for field type ${fieldType}`,
        errorCode: "VALUE_REQUIRED",
      };
    }

    // Check that the condition is valid for this field type
    const availableConditions = getAvailableConditions(fieldType);
    if (
      availableConditions.length > 0 &&
      !availableConditions.includes(criterion.condition)
    ) {
      return {
        isValid: false,
        error: `Invalid condition '${
          criterion.condition
        }' for field type ${fieldType}. Available: ${availableConditions.join(
          ", "
        )}`,
        errorCode: "INVALID_CONDITION",
        availableConditions,
      };
    }

    // Specific validations according to the field type
    const typeValidation = validateByFieldType(criterion, fieldType);
    if (!typeValidation.isValid) {
      return typeValidation;
    }

    return {
      isValid: true,
      message: `Criterion valid for field type ${fieldType}`,
    };
  } catch (error) {
    logger.error(`Error validating criterion: ${error.message}`);
    return {
      isValid: false,
      error: "Criterion validation error",
      errorCode: "VALIDATION_ERROR",
    };
  }
}

/**
 * Specific validation according to the field type
 * @param {Object} criterion - Criterion to validate
 * @param {string} fieldType - Type du champ
 * @returns {Object} Result of the validation
 */
function validateByFieldType(criterion, fieldType) {
  switch (fieldType) {
    case "NUMBER":
      return validateNumberCriterion(criterion);
    case "DATE":
      return validateDateCriterion(criterion);
    case "BOOLEAN":
      return validateBooleanCriterion(criterion);
    case "SELECT":
    case "MULTI_SELECT":
      return validateSelectCriterion(criterion);
    case "RANGE":
      return validateRangeCriterion(criterion);
    default:
      return { isValid: true };
  }
}

/**
 * Validates a criterion of type NUMBER
 */
function validateNumberCriterion(criterion) {
  const value = parseFloat(criterion.value);
  if (isNaN(value)) {
    return {
      isValid: false,
      error: "Value must be a valid number",
      errorCode: "INVALID_NUMBER",
    };
  }

  if (criterion.condition === "BETWEEN") {
    if (!criterion.maxValue || isNaN(parseFloat(criterion.maxValue))) {
      return {
        isValid: false,
        error:
          "maxValue is required and must be a valid number for BETWEEN condition",
        errorCode: "INVALID_MAX_VALUE",
      };
    }
  }

  return { isValid: true };
}

/**
  * Validates a criterion of type DATE
 */
function validateDateCriterion(criterion) {
  const date = new Date(criterion.value);
  if (isNaN(date.getTime())) {
    return {
      isValid: false,
      error: "Value must be a valid date",
      errorCode: "INVALID_DATE",
    };
  }

  if (criterion.condition === "BETWEEN") {
    const maxDate = new Date(criterion.maxValue);
    if (!criterion.maxValue || isNaN(maxDate.getTime())) {
      return {
        isValid: false,
        error:
          "maxValue is required and must be a valid date for BETWEEN condition",
        errorCode: "INVALID_MAX_DATE",
      };
    }
  }

  return { isValid: true };
}

/**
 * Validates a criterion of type BOOLEAN
 */
function validateBooleanCriterion(criterion) {
  if (
    typeof criterion.value !== "boolean" &&
    criterion.value !== "true" &&
    criterion.value !== "false"
  ) {
    return {
      isValid: false,
      error: "Value must be a boolean (true/false)",
      errorCode: "INVALID_BOOLEAN",
    };
  }

  return { isValid: true };
}

/**
 * Validates a criterion of type SELECT/MULTI_SELECT
 */
function validateSelectCriterion(criterion) {
  if (!criterion.optionId) {
    return {
      isValid: false,
      error: "optionId is required for SELECT fields",
      errorCode: "OPTION_ID_REQUIRED",
    };
  }

  return { isValid: true };
}

/**
 * Validates a criterion of type RANGE
 */
function validateRangeCriterion(criterion) {
  const min = parseFloat(criterion.value);
  if (isNaN(min)) {
    return {
      isValid: false,
      error: "Value (min) must be a valid number for RANGE fields",
      errorCode: "INVALID_RANGE_MIN",
    };
  }

  if (criterion.condition === "BETWEEN") {
    const max = parseFloat(criterion.maxValue);
    if (isNaN(max)) {
      return {
        isValid: false,
        error:
          "maxValue must be a valid number for BETWEEN condition in RANGE fields",
        errorCode: "INVALID_RANGE_MAX",
      };
    }

    if (min >= max) {
      return {
        isValid: false,
        error:
          "maxValue must be greater than value (min) for BETWEEN condition",
        errorCode: "INVALID_RANGE_ORDER",
      };
    }
  }

  return { isValid: true };
}

/**
 * Filters the criteria by removing those that are not necessary
 * @param {Array} criteria - List of criteria
 * @param {Array} standardFields - List of standard fields
 * @returns {Array} Filtered criteria
 */
function filterOptionalCriteria(criteria, standardFields) {
  if (!Array.isArray(criteria)) return [];

  return criteria.filter((criterion) => {
    const standardField = standardFields.find(
      (field) => field._id.toString() === criterion.standardFieldId.toString()
    );

    if (!standardField) {
      logger.warn(
        `StandardField not found for criterion: ${criterion.standardFieldId}`
      );
        return false; // Remove criteria without standard field
    }

    // Keep only the criteria for the types that need them
    return requiresCriteria(standardField.type);
  });
}

module.exports = {
  requiresCriteria,
  getAvailableConditions,
  validateCriterion,
  filterOptionalCriteria,
  FIELD_TYPES_WITHOUT_CRITERIA,
  FIELD_CONDITIONS,
};
