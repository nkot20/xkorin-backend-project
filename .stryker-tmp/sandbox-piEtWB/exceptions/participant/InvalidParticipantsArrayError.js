// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class InvalidParticipantsArrayError extends CustomError {
    constructor(lang = "en") {
        const { code, status, messages } = errorCatalog.INVALID_PARTICIPANTS_ARRAY;
        super(code, status, messages[lang]);
    }
}

module.exports = InvalidParticipantsArrayError;