// @ts-nocheck
const CustomError = require('../CustomError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

class AnswerAlreadyExistsError extends CustomError {
    constructor() {
        const errorDetails = ERROR_CATALOG.ANSWER_ALREADY_EXISTS;
        super(errorDetails.code, errorDetails.status, errorDetails.messages);
    }
}

module.exports = AnswerAlreadyExistsError; 