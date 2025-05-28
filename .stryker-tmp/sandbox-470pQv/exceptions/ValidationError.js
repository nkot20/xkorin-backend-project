// @ts-nocheck
const CustomError = require('./CustomError');

class ValidationError extends CustomError {
  constructor(message) {
    super('VALIDATION_ERROR', 400, { en: message, fr: message });
  }
}

module.exports = ValidationError;
