// @ts-nocheck
// tests/exceptions/AuthWeakPasswordError.test.js

const AuthWeakPasswordError = require('../../exceptions/AuthWeakPasswordError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
const CustomError = require('../../exceptions/CustomError');

describe('AuthWeakPasswordError', () => {
    let error;

    beforeEach(() => {
        error = new AuthWeakPasswordError();
        console.log('AuthWeakPasswordError instance created.');
    });

    test('should be an instance of CustomError', () => {
        expect(error).toBeInstanceOf(CustomError);
        console.log('AuthWeakPasswordError is an instance of CustomError.');
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.AUTH_WEAK_PASSWORD.code);
        console.log(`AuthWeakPasswordError code is ${error.code}.`);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.AUTH_WEAK_PASSWORD.status);
        console.log(`AuthWeakPasswordError status is ${error.status}.`);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.AUTH_WEAK_PASSWORD.messages);
        console.log('AuthWeakPasswordError messages are correct.');
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.AUTH_WEAK_PASSWORD.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.AUTH_WEAK_PASSWORD.messages.fr);
       
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.AUTH_WEAK_PASSWORD.messages.en);
        console.log('AuthWeakPasswordError getMessage works correctly for different languages.');
    });
});
