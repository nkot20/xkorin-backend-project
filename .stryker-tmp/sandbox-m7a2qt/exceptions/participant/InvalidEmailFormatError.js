// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InvalidEmailFormatError extends CustomError {
    constructor(invalidEmail, lang = "en") {
        const { code, status, messages } = errorCatalog.INVALID_EMAIL_FORMAT;
        super(code, status, `${messages[lang]}: ${invalidEmail}`);
    }
}

module.exports = InvalidEmailFormatError;