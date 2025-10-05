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
  // Belgique
  BE: {
    pattern: /^(\+32|32)?(4[56789][0-9]{7}|[1-9][0-9]{7})$/,
    format: "+32XXXXXXXXX",
    example: "+32475123456",
  },
  // Suisse
  CH: {
    pattern: /^(\+41|41)?[1-9][0-9]{8}$/,
    format: "+41XXXXXXXXX",
    example: "+41791234567",
  },
  // Maroc
  MA: {
    pattern: /^(\+212|212)?[5-7][0-9]{8}$/,
    format: "+212XXXXXXXXX",
    example: "+212612345678",
  },
  // Sénégal
  SN: {
    pattern: /^(\+221|221)?[76][0-9]{8}$/,
    format: "+221XXXXXXXXX",
    example: "+221771234567",
  },
  // Côte d’Ivoire
  CI: {
    pattern: /^(\+225|225)?(0?[1-9][0-9]{7}|[0-9]{10})$/,
    format: "+225XXXXXXXXXX",
    example: "+2250102030405",
  },
  // Nigéria
  NG: {
    pattern: /^(\+234|234)?[789][01][0-9]{8}$/,
    format: "+234XXXXXXXXXX",
    example: "+2348012345678",
  },
  // Kenya
  KE: {
    pattern: /^(\+254|254)?[17][0-9]{8}$/,
    format: "+254XXXXXXXXX",
    example: "+254712345678",
  },
  // Tunisie
  TN: {
    pattern: /^(\+216|216)?[2-9][0-9]{7}$/,
    format: "+216XXXXXXXX",
    example: "+21620123456",
  },
  // Algérie
  DZ: {
    pattern: /^(\+213|213)?[5-7][0-9]{8}$/,
    format: "+213XXXXXXXXX",
    example: "+213551234567",
  },
};

// Dial codes mapping (subset matching PHONE_PATTERNS)
const DIAL_CODES = {
  CM: "+237",
  FR: "+33",
  US: "+1",
  GB: "+44",
  CA: "+1",
  DE: "+49",
  ES: "+34",
  IT: "+39",
  BE: "+32",
  CH: "+41",
  MA: "+212",
  SN: "+221",
  CI: "+225",
  NG: "+234",
  KE: "+254",
  TN: "+216",
  DZ: "+213",
};

const BASIC_INTERNATIONAL_REGEX = /^(\+?[1-9][0-9]{6,14})$/;

function normalizePhoneNumber(phoneNumber) {
  return String(phoneNumber || "").replace(/[\s\-\(\)\.]/g, "");
}

function detectCountryFromPrefix(cleanedPhone) {
  const entries = Object.entries(DIAL_CODES).sort(
    (a, b) => b[1].length - a[1].length
  );
  for (const [cc, dial] of entries) {
    if (
      cleanedPhone.startsWith(dial.replace("+", "")) ||
      cleanedPhone.startsWith(dial)
    ) {
      return cc;
    }
  }
  return null;
}

function toE164(cleanedPhone, countryCode = "CM") {
  const dial = DIAL_CODES[(countryCode || "").toUpperCase()];
  if (!dial) {
    return cleanedPhone.startsWith("+") ? cleanedPhone : `+${cleanedPhone}`;
  }
  if (cleanedPhone.startsWith("+")) return cleanedPhone;
  if (cleanedPhone.startsWith(dial.replace("+", ""))) return `+${cleanedPhone}`;
  return `${dial}${cleanedPhone}`;
}

/**
 * Validate phone number based on country code
 * @param {string} phoneNumber - Phone number to validate
 * @param {string} countryCode - Country code (ISO 3166-1 alpha-2)
 * @param {Object} options - Validation options { returnE164?: boolean, autoDetect?: boolean }
 * @returns {Object} Validation result
 */
function validatePhoneNumber(phoneNumber, countryCode = "CM", options = {}) {
  const { returnE164 = true, autoDetect = true } = options;
  try {
    if (!phoneNumber) {
      return {
        isValid: false,
        error: "Phone number is required",
        errorCode: "PHONE_REQUIRED",
      };
    }

    // Clean the number (remove spaces and special characters)
    const cleanedPhone = normalizePhoneNumber(phoneNumber);

    // Check if the country is supported
    let cc = (countryCode || "").toUpperCase();
    let countryConfig = PHONE_PATTERNS[cc];
    if (!countryConfig && autoDetect) {
      const detected = detectCountryFromPrefix(cleanedPhone);
      if (detected && PHONE_PATTERNS[detected]) {
        cc = detected;
        countryConfig = PHONE_PATTERNS[detected];
      }
    }
    if (!countryConfig) {
      logger.warn(
        `Country code ${countryCode} not supported for phone validation`
      );
      // Basic validation for unsupported countries
      const basicPattern = BASIC_INTERNATIONAL_REGEX;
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
        countryCode: null,
        cleanedPhone: basicPattern.test(cleanedPhone) ? cleanedPhone : null,
        e164: basicPattern.test(cleanedPhone)
          ? cleanedPhone.startsWith("+")
            ? cleanedPhone
            : `+${cleanedPhone}`
          : null,
      };
    }

    // Validate with the country pattern
    const isValid = countryConfig.pattern.test(cleanedPhone);

    return {
      isValid,
      error: isValid ? null : `Invalid phone number format for ${cc}`,
      errorCode: isValid ? null : "INVALID_PHONE_FORMAT",
      format: countryConfig.format,
      example: countryConfig.example,
      countryCode: cc,
      cleanedPhone: isValid ? cleanedPhone : null,
      e164: isValid && returnE164 ? toE164(cleanedPhone, cc) : null,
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
  const validation = validatePhoneNumber(phoneNumber, countryCode, {
    returnE164: true,
    autoDetect: true,
  });

  if (!validation.isValid) {
    return phoneNumber; // Return original if invalid
  }

  const cleaned = validation.cleanedPhone;
  const config = PHONE_PATTERNS[countryCode.toUpperCase()];

  if (!config) {
    return (
      validation.e164 || (cleaned.startsWith("+") ? cleaned : `+${cleaned}`)
    );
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
      return (
        validation.e164 || (cleaned.startsWith("+") ? cleaned : `+${cleaned}`)
      );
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
  DIAL_CODES,
  normalizePhoneNumber,
  toE164,
};
