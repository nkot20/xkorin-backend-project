// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class MissingRequiredFieldError extends CustomError {
    constructor(fieldName, lang = "en") {
        const { code, status, messages } = errorCatalog.MISSING_REQUIRED_FIELD;
        super(code, status, `${messages[lang]}: ${fieldName}`);
        this.field = fieldName;
    }
}

module.exports = MissingRequiredFieldError;