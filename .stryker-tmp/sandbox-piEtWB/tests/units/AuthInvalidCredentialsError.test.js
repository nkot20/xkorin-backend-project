// @ts-nocheck
// tests/exceptions/AuthUserExistsError.test.js

const AuthUserExistsError = require('../../exceptions/AuthUserExistsError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
const CustomError = require('../../exceptions/CustomError');

describe('AuthUserExistsError', () => {
    let error;

    beforeEach(() => {
        error = new AuthUserExistsError();
        console.log('AuthUserExistsError instance created.');
    });

    test('should be an instance of CustomError', () => {
        expect(error).toBeInstanceOf(CustomError);
        console.log('AuthUserExistsError is an instance of CustomError.');
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.AUTH_USER_EXISTS.code);
        console.log(`AuthUserExistsError code is ${error.code}.`);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.AUTH_USER_EXISTS.status);
        console.log(`AuthUserExistsError status is ${error.status}.`);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.AUTH_USER_EXISTS.messages);
        console.log('AuthUserExistsError messages are correct.');
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.AUTH_USER_EXISTS.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.AUTH_USER_EXISTS.messages.fr);
      
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.AUTH_USER_EXISTS.messages.en);
        console.log('AuthUserExistsError getMessage works correctly for different languages.');
    });
});
