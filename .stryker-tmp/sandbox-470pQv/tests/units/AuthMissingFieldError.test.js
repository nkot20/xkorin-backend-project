// @ts-nocheck
const AuthMissingFieldError = require('../../exceptions/AuthMissingFieldError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');

describe('AuthMissingFieldError', () => {
    let error;

    beforeEach(() => {
        error = new AuthMissingFieldError();
    });

    test('should be an instance of CustomError', () => {
        const CustomError = require('../../exceptions/CustomError');
        expect(error).toBeInstanceOf(CustomError);
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.AUTH_MISSING_FIELD.code);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.AUTH_MISSING_FIELD.status);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.AUTH_MISSING_FIELD.messages);
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.AUTH_MISSING_FIELD.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.AUTH_MISSING_FIELD.messages.fr);
       
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.AUTH_MISSING_FIELD.messages.en);
    });
});
