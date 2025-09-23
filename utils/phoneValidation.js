const logger = require("../logger");

/**
 * Configuration of phone number validation by country
 */
const PHONE_PATTERNS = {
  // Cameroun
  CM: {
    pattern: /^(\+237|237)?[26][0-9]{8}$/,
    format: "+237XXXXXXXXX",
    example: "+237612345678",
  },
  // France
  FR: {
    pattern: /^(\+33|33)?[1-9][0-9]{8}$/,
    format: "+33XXXXXXXXX",
    example: "+33123456789",
  },
  // États-Unis
  US: {
    pattern: /^(\+1|1)?[2-9][0-9]{2}[2-9][0-9]{2}[0-9]{4}$/,
    format: "+1XXXXXXXXXX",
    example: "+12125551234",
  },
  // Royaume-Uni
  GB: {
    pattern: /^(\+44|44)?[1-9][0-9]{8,9}$/,
    format: "+44XXXXXXXXXX",
    example: "+441234567890",
  },
  // Canada
  CA: {
    pattern: /^(\+1|1)?[2-9][0-9]{2}[2-9][0-9]{2}[0-9]{4}$/,
    format: "+1XXXXXXXXXX",
    example: "+15142345678",
  },
  // Allemagne
  DE: {
    pattern: /^(\+49|49)?[1-9][0-9]{10,11}$/,
    format: "+49XXXXXXXXXXX",
    example: "+491234567890",
  },
  // Espagne
  ES: {
    pattern: /^(\+34|34)?[6-9][0-9]{8}$/,
    format: "+34XXXXXXXXX",
    example: "+34612345678",
  },
  // Italie
  IT: {
    pattern: /^(\+39|39)?[3][0-9]{8,9}$/,
    format: "+39XXXXXXXXXX",
    example: "+393123456789",
  },
};

/**
 * Validate phone number based on country code
 * @param {string} phoneNumber - Phone number to validate
 * @param {string} countryCode - Country code (ISO 3166-1 alpha-2)
 * @returns {Object} Validation result
 */
function validatePhoneNumber(phoneNumber, countryCode = "CM") {
  try {
    if (!phoneNumber) {
      return {
        isValid: false,
        error: "Phone number is required",
        errorCode: "PHONE_REQUIRED",
      };
    }

    // Clean the number (remove spaces and special characters)
    const cleanedPhone = phoneNumber.replace(/[\s\-\(\)\.]/g, "");

    // Check if the country is supported
    const countryConfig = PHONE_PATTERNS[countryCode.toUpperCase()];
    if (!countryConfig) {
      logger.warn(
        `Country code ${countryCode} not supported for phone validation`
      );
      // Basic validation for unsupported countries
      const basicPattern = /^(\+?[1-9][0-9]{6,14})$/;
      return {
        isValid: basicPattern.test(cleanedPhone),
        error: basicPattern.test(cleanedPhone)
          ? null
          : "Invalid phone number format",
        errorCode: basicPattern.test(cleanedPhone)
          ? null
          : "INVALID_PHONE_FORMAT",
        format: "International format: +XXXXXXXXXXXX",
        example: "+1234567890",
      };
    }

    // Validate with the country pattern
    const isValid = countryConfig.pattern.test(cleanedPhone);

    return {
      isValid,
      error: isValid ? null : `Invalid phone number format for ${countryCode}`,
      errorCode: isValid ? null : "INVALID_PHONE_FORMAT",
      format: countryConfig.format,
      example: countryConfig.example,
      countryCode,
      cleanedPhone: isValid ? cleanedPhone : null,
    };
  } catch (error) {
    logger.error(`Error validating phone number: ${error.message}`);
    return {
      isValid: false,
      error: "Phone validation error",
      errorCode: "PHONE_VALIDATION_ERROR",
    };
  }
}

/**
 * Format phone number to international format
 * @param {string} phoneNumber - Phone number to format
 * @param {string} countryCode - Country code
 * @returns {string} Formatted phone number
 */
function formatPhoneNumber(phoneNumber, countryCode = "CM") {
  const validation = validatePhoneNumber(phoneNumber, countryCode);

  if (!validation.isValid) {
    return phoneNumber; // Return original if invalid
  }

  const cleaned = validation.cleanedPhone;
  const config = PHONE_PATTERNS[countryCode.toUpperCase()];

  if (!config) {
    return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
  }

  // Add country prefix if not present
  switch (countryCode.toUpperCase()) {
    case "CM":
      return cleaned.startsWith("+237")
        ? cleaned
        : cleaned.startsWith("237")
        ? `+${cleaned}`
        : `+237${cleaned}`;
    case "FR":
      return cleaned.startsWith("+33")
        ? cleaned
        : cleaned.startsWith("33")
        ? `+${cleaned}`
        : `+33${cleaned}`;
    case "US":
    case "CA":
      return cleaned.startsWith("+1")
        ? cleaned
        : cleaned.startsWith("1")
        ? `+${cleaned}`
        : `+1${cleaned}`;
    case "GB":
      return cleaned.startsWith("+44")
        ? cleaned
        : cleaned.startsWith("44")
        ? `+${cleaned}`
        : `+44${cleaned}`;
    case "DE":
      return cleaned.startsWith("+49")
        ? cleaned
        : cleaned.startsWith("49")
        ? `+${cleaned}`
        : `+49${cleaned}`;
    case "ES":
      return cleaned.startsWith("+34")
        ? cleaned
        : cleaned.startsWith("34")
        ? `+${cleaned}`
        : `+34${cleaned}`;
    case "IT":
      return cleaned.startsWith("+39")
        ? cleaned
        : cleaned.startsWith("39")
        ? `+${cleaned}`
        : `+39${cleaned}`;
    default:
      return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
  }
}

/**
 * Get supported countries for phone validation
 * @returns {Array} List of supported countries
 */
function getSupportedCountries() {
  return Object.keys(PHONE_PATTERNS).map((code) => ({
    code,
    pattern: PHONE_PATTERNS[code].format,
    example: PHONE_PATTERNS[code].example,
  }));
}

module.exports = {
  validatePhoneNumber,
  formatPhoneNumber,
  getSupportedCountries,
  PHONE_PATTERNS,
};
