// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG }  = require('../../utils/errorCatalog');
class OptionProcessingError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.OPTION_PROCESSING_FAILED;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = OptionProcessingError;