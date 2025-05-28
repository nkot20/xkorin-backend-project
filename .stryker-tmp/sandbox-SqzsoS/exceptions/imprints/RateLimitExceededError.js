// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class RateLimitExceededError extends CustomError {
    constructor(lang = 'en') {
        const errorDetails = ERROR_CATALOG.RATE_LIMIT_EXCEEDED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
        this.lang = lang;
    }
    getMessage() {
        return this.messages[this.lang] || this.messages['en'];
    }

}

module.exports = RateLimitExceededError;