// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class CorruptedData extends CustomError {
    constructor(lang = 'en') {
        const errorDetails = ERROR_CATALOG.CORRUPTED_DATA;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
        this.lang = lang;
    }
    getMessage() {
        return this.messages[this.lang] || this.messages['en'];
    }

}

module.exports = CorruptedData;