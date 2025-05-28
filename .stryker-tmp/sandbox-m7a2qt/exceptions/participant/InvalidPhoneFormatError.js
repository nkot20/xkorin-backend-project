// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InvalidPhoneFormatError extends CustomError {
    constructor(invalidPhone, lang = "en") {
        const { code, status, messages } = errorCatalog.INVALID_PHONE_FORMAT;
        super(code, status, `${messages[lang]}: ${invalidPhone}`);
    }
}

module.exports = InvalidPhoneFormatError;