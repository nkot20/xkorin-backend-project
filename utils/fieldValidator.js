const User = require("../models/User");
const Usager = require("../models/Usager");

/**
 * get all available fields for eligibility criteria validation
 * simulate the fusion of User and Usager data as in getUserWithCompany
 * @returns {Array<string>} Liste des noms de champs disponibles
 */
function getAvailableFieldNames() {
  // get field names from Mongoose schemas
  const userFields = Object.keys(User.schema.paths);
  const usagerFields = Object.keys(Usager.schema.paths);

  // combine and deduplicate
  const allFields = [...new Set([...userFields, ...usagerFields])];

  // filter system and sensitive fields
  const excludedFields = [
    "_id",
    "__v",
    "password",
    "salt",
    "resetToken",
    "resetTokenExpiration",
    "validationToken",
    "validationExpirationToken",
    "createdAt",
    "updatedAt",
  ];

  return allFields.filter((field) => !excludedFields.includes(field));
}

/**
 * validate if a StandardField name corresponds to an available field
 * @param {string} fieldName - name of the field to validate
 * @returns {Object} validation result
 */
function validateStandardFieldName(fieldName) {
  const availableFields = getAvailableFieldNames();
  const isValid = availableFields.includes(fieldName);

  return {
    isValid,
    fieldName,
    availableFields: isValid ? null : availableFields, // return available options if invalid
    suggestions: isValid ? null : getSuggestions(fieldName, availableFields),
  };
}

/**
 * suggest similar field names
 * @param {string} fieldName - name of the field to suggest
 * @param {Array<string>} availableFields - available fields
 * @returns {Array<string>} suggestions of similar field names
 */
function getSuggestions(fieldName, availableFields) {
  const suggestions = [];
  const lowerFieldName = fieldName.toLowerCase();

  // partial match search
  availableFields.forEach((field) => {
    const lowerField = field.toLowerCase();
    if (
      lowerField.includes(lowerFieldName) ||
      lowerFieldName.includes(lowerField) ||
      levenshteinDistance(lowerFieldName, lowerField) <= 2
    ) {
      suggestions.push(field);
    }
  });

  return suggestions.slice(0, 5); // limit to 5 suggestions
}

/**
 * calculate the Levenshtein distance between two strings
 * @param {string} str1 - first string
 * @param {string} str2 - second string
 * @returns {number} Levenshtein distance
 */
function levenshteinDistance(str1, str2) {
  const matrix = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

/**
 * validate all StandardField to ensure they correspond to available fields
 * @returns {Promise<Object>} validation results
 */
async function validateAllStandardFields() {
  const StandardField = require("../models/StandardField");

  try {
    const standardFields = await StandardField.find({});
    const results = {
      totalFields: standardFields.length,
      validFields: [],
      invalidFields: [],
      summary: {
        valid: 0,
        invalid: 0,
      },
    };

    standardFields.forEach((field) => {
      const validation = validateStandardFieldName(field.name);
      if (validation.isValid) {
        results.validFields.push({
          id: field._id,
          name: field.name,
          description: field.description,
        });
        results.summary.valid++;
      } else {
        results.invalidFields.push({
          id: field._id,
          name: field.name,
          description: field.description,
          suggestions: validation.suggestions,
        });
        results.summary.invalid++;
      }
    });

    return results;
  } catch (error) {
    throw new Error(`Error validating StandardField: ${error.message}`);
  }
}

module.exports = {
  getAvailableFieldNames,
  validateStandardFieldName,
  validateAllStandardFields,
  getSuggestions,
}; 