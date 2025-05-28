// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class NoDataAvailableError extends CustomError {
    constructor(lang = 'en') {
        const errorDetails = ERROR_CATALOG.NO_DATA_AVAILABLE;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
        this.lang = lang;
    }
    getMessage() {
        return this.messages[this.lang] || this.messages['en'];
    }

}

module.exports = NoDataAvailableError;