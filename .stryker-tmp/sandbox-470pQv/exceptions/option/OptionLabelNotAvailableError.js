// @ts-nocheck
const CustomError = require('../../exceptions/CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class OptionLabelNotAvailableError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.OPTION_LABEL_NOT_AVAILABLE;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = OptionLabelNotAvailableError;